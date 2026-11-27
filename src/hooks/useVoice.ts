import { useCallback, useEffect, useRef, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

// ──────────────────────────────────────────────────────────────────────────────
// Speech-to-Text (browser Web Speech API)
// ──────────────────────────────────────────────────────────────────────────────

type RecognitionState = {
  supported: boolean;
  listening: boolean;
  interim: string;
  error: string | null;
};

export function useSpeechRecognition(opts?: { lang?: string; onFinal?: (text: string) => void }) {
  const { lang = "en-US", onFinal } = opts ?? {};
  const recRef = useRef<any>(null);
  const finalRef = useRef<string>("");
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const supported =
    typeof window !== "undefined" &&
    !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const [state, setState] = useState<RecognitionState>({
    supported,
    listening: false,
    interim: "",
    error: null,
  });

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* noop */
    }
  }, []);

  const start = useCallback(() => {
    if (!supported) {
      setState((s) => ({ ...s, error: "Speech recognition not supported in this browser." }));
      return;
    }
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        /* noop */
      }
    }

    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    finalRef.current = "";

    rec.onstart = () => setState((s) => ({ ...s, listening: true, error: null, interim: "" }));
    rec.onerror = (e: any) => {
      const code = e?.error ?? "error";
      const friendly =
        code === "not-allowed"
          ? "Microphone permission denied."
          : code === "no-speech"
            ? "No speech detected."
            : code === "audio-capture"
              ? "No microphone found."
              : `Voice error: ${code}`;
      setState((s) => ({ ...s, listening: false, error: friendly }));
    };
    rec.onend = () => {
      setState((s) => ({ ...s, listening: false, interim: "" }));
      const final = finalRef.current.trim();
      if (final && onFinalRef.current) onFinalRef.current(final);
      finalRef.current = "";
    };
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += (finalRef.current ? " " : "") + r[0].transcript;
        else interim += r[0].transcript;
      }
      setState((s) => ({ ...s, interim }));
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch (err) {
      setState((s) => ({ ...s, error: (err as Error).message }));
    }
  }, [lang, supported]);

  // Auto-stop on unmount.
  useEffect(() => () => stop(), [stop]);

  return { ...state, start, stop };
}

// ──────────────────────────────────────────────────────────────────────────────
// Text-to-Speech (browser SpeechSynthesis)
// ──────────────────────────────────────────────────────────────────────────────

export function useSpeechSynthesis() {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback(
    (text: string) => {
      if (!supported || !text.trim()) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text.slice(0, 4000));
        u.rate = 1;
        u.pitch = 1;
        u.onstart = () => setSpeaking(true);
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(u);
      } catch {
        setSpeaking(false);
      }
    },
    [supported],
  );

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  useEffect(
    () => () => {
      if (supported) window.speechSynthesis.cancel();
    },
    [supported],
  );

  return { supported, speaking, speak, cancel };
}
