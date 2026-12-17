import SwiftUI
import Capacitor
import CoreLocation
import AVFoundation
import UIKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CoachBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Enregistre le module natif de l'appli auprès de Capacitor.
class CoachBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(RunCoachPlugin())
    }
}

/// Module natif « RunCoach » :
/// - enregistre le GPS, y compris écran verrouillé (mode arrière-plan « location ») ;
/// - annonce à voix haute les kilomètres et les virages de la boucle proposée, même
///   quand l'interface web est en pause, car tout est calculé ici, côté natif ;
/// - garde l'écran allumé pendant la muscu.
@objc(RunCoachPlugin)
public class RunCoachPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate, AVSpeechSynthesizerDelegate {
    public let identifier = "RunCoachPlugin"
    public let jsName = "RunCoach"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "watch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "points", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "coach", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "guide", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "speak", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "keepAwake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise)
    ]

    private var manager: CLLocationManager?
    private let synth = AVSpeechSynthesizer()

    // Points reçus depuis le début de la course : [lat, lng, alt, précision, heure ms, précision verticale]
    private var pts: [[Double]] = []
    private var record = true

    // Coach vocal
    private var voice = true
    private var active = false
    private var actBase: Double = 0
    private var actAt = Date()
    private var cues: [(at: Double, text: String)] = []
    private var nextCue = 0
    private var dist: Double = 0
    private var splits = 0
    private var lastSplit: Double = 0
    private var lastLoc: CLLocation?
    private var timer: Timer?

    // Guidage sur la boucle : tracé, distances cumulées, consignes et avancement
    private struct Turn { let at: Double; let now: String; let pre: String; let pf: Bool }
    private var gP: [(lat: Double, lng: Double)] = []
    private var gC: [Double] = []
    private var gIns: [Turn] = []
    private var gMsg: [String: String] = [:]
    private var gSig = ""
    private var gOn = true
    private var gProg: Double = 0
    private var gOff = false
    private var gOffN = 0
    private var gDone: [Int] = []
    private var gLast = false
    private var gFin = false
    private var gCand: (a0: Double, a: Double)?
    private var gRe: (a0: Double, a: Double)?

    override public func load() {
        synth.delegate = self
    }

    // MARK: - GPS

    @objc func watch(_ call: CAPPluginCall) {
        let keepAliveOnly = call.getBool("keepAlive", false)
        DispatchQueue.main.async {
            self.stopManager()
            self.pts = []
            self.record = !keepAliveOnly
            let m = CLLocationManager()
            m.delegate = self
            m.activityType = .fitness
            m.desiredAccuracy = keepAliveOnly ? kCLLocationAccuracyThreeKilometers : kCLLocationAccuracyBest
            m.distanceFilter = kCLDistanceFilterNone
            m.pausesLocationUpdatesAutomatically = false
            m.allowsBackgroundLocationUpdates = true
            m.showsBackgroundLocationIndicator = true
            self.manager = m
            switch m.authorizationStatus {
            case .notDetermined:
                m.requestWhenInUseAuthorization()
            case .denied, .restricted:
                self.notifyListeners("err", data: ["code": "denied"])
            default:
                break
            }
            m.startUpdatingLocation()
            call.resolve(["ok": true])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.stopManager()
            self.pts = []
            self.active = false
            self.cues = []
            self.gP = []
            self.gSig = ""
            self.timer?.invalidate()
            self.timer = nil
            call.resolve()
        }
    }

    @objc func points(_ call: CAPPluginCall) {
        let from = max(0, call.getInt("from", 0))
        DispatchQueue.main.async {
            let slice: [[Double]] = from < self.pts.count ? Array(self.pts[from...]) : []
            call.resolve(["from": from, "pts": slice])
        }
    }

    private func stopManager() {
        manager?.stopUpdatingLocation()
        manager?.delegate = nil
        manager = nil
        lastLoc = nil
    }

    public func locationManagerDidChangeAuthorization(_ m: CLLocationManager) {
        if m.authorizationStatus == .denied || m.authorizationStatus == .restricted {
            notifyListeners("err", data: ["code": "denied"])
        }
    }

    public func locationManager(_ m: CLLocationManager, didFailWithError error: Error) {
        if let e = error as? CLError, e.code == .denied {
            notifyListeners("err", data: ["code": "denied"])
        }
    }

    public func locationManager(_ m: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard record else { return }
        for l in locations {
            let p: [Double] = [
                l.coordinate.latitude, l.coordinate.longitude, l.altitude,
                l.horizontalAccuracy, (l.timestamp.timeIntervalSince1970 * 1000).rounded(), l.verticalAccuracy
            ]
            pts.append(p)
            notifyListeners("loc", data: ["i": pts.count - 1, "p": p])
            coachDistance(l)
            guideStep(l)
        }
    }

    // MARK: - Coach vocal

    /// Reçoit l'état de la course depuis l'interface : en cours ou en pause,
    /// temps actif, distance, kilomètres déjà annoncés et phases du programme.
    @objc func coach(_ call: CAPPluginCall) {
        let v = call.getBool("voice", true), on = call.getBool("active", false)
        let act = call.getDouble("act", 0), d = call.getDouble("dist", 0)
        let sp = call.getInt("splits", 0), ls = call.getDouble("lastSplit", 0)
        var list: [(at: Double, text: String)] = []
        for c in call.getArray("cues", []) {
            if let o = c as? JSObject, let at = (o["at"] as? NSNumber)?.doubleValue, let text = o["text"] as? String {
                list.append((at: at, text: text))
            }
        }
        DispatchQueue.main.async {
            let wasActive = self.active
            self.voice = v
            self.active = on
            self.actBase = act
            self.actAt = Date()
            self.dist = d
            self.splits = sp
            self.lastSplit = ls
            if !on || !wasActive { self.lastLoc = nil }
            self.cues = list.sorted { $0.at < $1.at }
            self.nextCue = self.cues.firstIndex(where: { $0.at >= act - 0.5 }) ?? self.cues.count
            self.timer?.invalidate()
            self.timer = nil
            if on && self.nextCue < self.cues.count {
                let t = Timer(timeInterval: 0.5, repeats: true) { [weak self] _ in self?.tick() }
                RunLoop.main.add(t, forMode: .common)
                self.timer = t
                self.tick()
            }
            call.resolve()
        }
    }

    private func activeTime(at date: Date = Date()) -> Double {
        return active ? actBase + max(0, date.timeIntervalSince(actAt)) : actBase
    }

    private func tick() {
        guard active else { return }
        let a = activeTime()
        var spoken: String?
        while nextCue < cues.count && cues[nextCue].at <= a {
            spoken = cues[nextCue].text
            nextCue += 1
        }
        if let s = spoken { say(s) }
        if nextCue >= cues.count {
            timer?.invalidate()
            timer = nil
        }
    }

    private func coachDistance(_ l: CLLocation) {
        guard active, l.horizontalAccuracy >= 0, l.horizontalAccuracy <= 40 else { return }
        guard let prev = lastLoc else { lastLoc = l; return }
        let d = l.distance(from: prev)
        let dt = l.timestamp.timeIntervalSince(prev.timestamp)
        if d < max(3, l.horizontalAccuracy * 0.25) { return }
        if dt > 0 && d / dt > 9 { return }
        dist += d
        lastLoc = l
        let act = activeTime(at: l.timestamp)
        while dist >= Double(splits + 1) * 1000 {
            let sp = act - lastSplit
            splits += 1
            lastSplit = act
            let mn = Int(sp) / 60, sc = Int(sp.rounded()) % 60
            say("\(splits) kilomètre\(splits > 1 ? "s" : ""). Dernier kilomètre en \(mn) minute\(mn > 1 ? "s" : "") \(sc).")
        }
    }

    // MARK: - Guidage sur la boucle

    private func num(_ v: Any?) -> Double? {
        if let d = v as? Double { return d }
        if let i = v as? Int { return Double(i) }
        if let n = v as? NSNumber { return n.doubleValue }
        return nil
    }

    /// Reçoit la boucle proposée et ses consignes (« Dans 50 mètres, tourne à droite »).
    /// Tant que la boucle ne change pas, l'avancement est conservé (pause, reprise).
    /// `on` coupe ou réactive la voix du guidage ; l'avancement continue d'être suivi.
    @objc func guide(_ call: CAPPluginCall) {
        let sig = call.getString("sig", "")
        let on = call.getBool("on", true)
        let flat = call.getArray("flat", []).compactMap { num($0) }
        var P: [(lat: Double, lng: Double)] = []
        var i = 0
        while i + 1 < flat.count { P.append((lat: flat[i], lng: flat[i + 1])); i += 2 }
        var C = call.getArray("cum", []).compactMap { num($0) }
        if C.count != P.count {
            C = [0]
            for k in stride(from: 1, to: P.count, by: 1) {
                let a = CLLocation(latitude: P[k - 1].lat, longitude: P[k - 1].lng)
                C.append(C[k - 1] + a.distance(from: CLLocation(latitude: P[k].lat, longitude: P[k].lng)))
            }
        }
        var ins: [Turn] = []
        for v in call.getArray("ins", []) {
            guard let o = v as? JSObject, let at = num(o["at"]), let now = o["now"] as? String, let pre = o["pre"] as? String else { continue }
            var pf = true
            if let b = o["pf"] as? Bool { pf = b } else if let n = o["pf"] as? NSNumber { pf = n.boolValue }
            ins.append(Turn(at: at, now: now, pre: pre, pf: pf))
        }
        var msg: [String: String] = [:]
        if let m = call.getObject("msg") { for (k, v) in m { if let t = v as? String { msg[k] = t } } }
        let fP = P, fC = C, fIns = ins, fMsg = msg
        DispatchQueue.main.async {
            self.gOn = on
            if fP.count >= 2 && (sig != self.gSig || self.gP.isEmpty) {
                self.gSig = sig
                self.gP = fP
                self.gC = fC
                self.gIns = fIns
                self.gMsg = fMsg
                self.gProg = 0
                self.gOff = false
                self.gOffN = 0
                self.gDone = Array(repeating: 0, count: fIns.count)
                self.gLast = false
                self.gFin = false
                self.gCand = nil
                self.gRe = nil
            }
            call.resolve()
        }
    }

    /// Point de la boucle le plus proche entre deux distances parcourues :
    /// écart en mètres et distance correspondante sur la boucle. Avec `near`, quand la boucle
    /// repasse au même endroit (aller-retour), on garde le passage le plus proche de l'avancement.
    private func gProj(_ lat: Double, _ lng: Double, _ from: Double, _ to: Double, near: Double? = nil) -> (d: Double, at: Double)? {
        guard gP.count >= 2 else { return nil }
        let k0 = cos(lat * .pi / 180) * 111320, k1 = 110540.0
        var best: (d: Double, at: Double)?
        var all: [(d: Double, at: Double)] = []
        for i in 1..<gP.count {
            if gC[i] < from || gC[i - 1] > to { continue }
            let A = gP[i - 1], B = gP[i]
            let ax = (A.lng - lng) * k0, ay = (A.lat - lat) * k1
            let dx = (B.lng - A.lng) * k0, dy = (B.lat - A.lat) * k1
            let l2 = dx * dx + dy * dy
            let t = l2 > 0 ? max(0, min(1, -(ax * dx + ay * dy) / l2)) : 0
            let c = (d: hypot(ax + dx * t, ay + dy * t), at: gC[i - 1] + (gC[i] - gC[i - 1]) * t)
            all.append(c)
            if best == nil || c.d < best!.d { best = c }
        }
        guard let b = best, let n = near else { return best }
        var sel = b
        for c in all where abs(c.at - b.at) > 30 && c.d <= min(30, b.d + 8) && abs(c.at - n) < abs(sel.at - n) { sel = c }
        return sel
    }

    private func guideStep(_ l: CLLocation) {
        guard active, gP.count >= 2, l.horizontalAccuracy >= 0, l.horizontalAccuracy <= 35 else { return }
        let lat = l.coordinate.latitude, lng = l.coordinate.longitude
        var out: [String] = []
        var m = gProj(lat, lng, gProg - 40, gProg + 300, near: gProg + 5)
        if let w = m, w.d <= 30 {
            gCand = nil
        } else {
            m = nil
            // Raccourci : on ne saute plus loin sur la boucle qu'après quelques positions qui avancent dans le bon sens.
            if let g = gProj(lat, lng, gProg - 40, .infinity), g.d <= 25 {
                if let c = gCand, g.at >= c.a - 8, g.at - c.a < 150 {
                    gCand = (a0: c.a0, a: g.at)
                    if g.at - c.a0 >= 15 { m = g; gCand = nil }
                } else {
                    gCand = (a0: g.at, a: g.at)
                }
            } else {
                gCand = nil
            }
        }
        let found = m != nil
        if let hit = m, gOff {
            // Retour sur la boucle : seulement après quelques positions qui avancent dans le bon sens.
            gOffN = 0
            if let r = gRe, hit.at >= r.a - 8 { gRe = (a0: r.a0, a: max(r.a, hit.at)) } else { gRe = (a0: hit.at, a: hit.at) }
            if let r = gRe, r.a - r.a0 >= 10 {
                gOff = false
                gRe = nil
                out.append(gMsg["back"] ?? "")
            } else {
                gProg = max(gProg, hit.at)
                m = nil
            }
        }
        if let hit = m {
            gOffN = 0
            let jump = hit.at - gProg > 300
            gProg = max(gProg, hit.at)
            for (i, x) in gIns.enumerated() where gDone[i] < 2 {
                let d = x.at - gProg
                if d < -10 || (jump && d < 0) { gDone[i] = 2; continue }
                if d <= 14 {
                    out.append(x.now)
                    gDone[i] = 2
                } else if d <= 60 && d > 35 && x.pf && gDone[i] == 0 {
                    out.append(x.pre.replacingOccurrences(of: "{d}", with: String(Int((d / 10).rounded()) * 10)))
                    gDone[i] = 1
                }
            }
            let tot = gC.last ?? 0
            if !gLast && tot > 2000 && tot - gProg <= 1000 && gProg > 300 { gLast = true; out.append(gMsg["last"] ?? "") }
            if !gFin && tot - gProg <= 25 && gProg > tot * 0.6 { gFin = true; out.append(gMsg["fin"] ?? "") }
        } else if !found {
            gOffN += 1
            if !gOff && gOffN >= 3 { gOff = true; gRe = nil; out.append(gMsg["off"] ?? "") }
        }
        let text = out.filter { !$0.isEmpty }.joined(separator: " ")
        // Une position reçue en retard ne fait plus parler : la consigne serait périmée.
        if gOn && !text.isEmpty && -l.timestamp.timeIntervalSinceNow < 15 { say(text) }
    }

    // MARK: - Voix

    @objc func speak(_ call: CAPPluginCall) {
        let text = call.getString("text", "")
        DispatchQueue.main.async {
            self.say(text, force: true)
            call.resolve()
        }
    }

    private func say(_ text: String, force: Bool = false) {
        guard !text.isEmpty, voice || force else { return }
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .voicePrompt, options: [.duckOthers, .interruptSpokenAudioAndMixWithOthers])
        try? s.setActive(true)
        if force && synth.isSpeaking { synth.stopSpeaking(at: .immediate) }
        let u = AVSpeechUtterance(string: text)
        u.voice = AVSpeechSynthesisVoice(language: "fr-FR")
        u.rate = AVSpeechUtteranceDefaultSpeechRate
        synth.speak(u)
    }

    /// La musique des autres applis (YouTube Music, Spotify…) est baissée pendant l'annonce
    /// (.duckOthers), puis remonte : on rend le son un court instant après la dernière phrase,
    /// sinon iOS peut refuser de le rendre et la musique resterait basse.
    private func releaseAudio() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
            if !self.synth.isSpeaking {
                try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
            }
        }
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        releaseAudio()
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        releaseAudio()
    }

    // MARK: - Divers

    @objc func keepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on", false)
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) {
                UIApplication.shared.open(url)
            }
            call.resolve()
        }
    }
}
