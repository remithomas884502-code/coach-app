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
/// - annonce à voix haute les kilomètres et les changements de phase, même quand
///   l'interface web est en pause, car tout est calculé ici, côté natif ;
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
        if synth.isSpeaking { synth.stopSpeaking(at: .immediate) }
        let u = AVSpeechUtterance(string: text)
        u.voice = AVSpeechSynthesisVoice(language: "fr-FR")
        u.rate = AVSpeechUtteranceDefaultSpeechRate
        synth.speak(u)
    }

    public func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        if !synthesizer.isSpeaking {
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        }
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
