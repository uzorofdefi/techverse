"use client";

class CinematicAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambient: GainNode | null = null;
  private effects: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private muted = false;
  private narrating = false;

  async start() {
    if (!this.context) {
      this.context = new AudioContext();

      this.master = this.context.createGain();
      this.ambient = this.context.createGain();
      this.effects = this.context.createGain();

      this.master.gain.value = this.muted ? 0 : 0.6;
      this.ambient.gain.value = 0;
      this.effects.gain.value = 0.15;

      this.ambient.connect(this.master);
      this.effects.connect(this.master);
      this.master.connect(this.context.destination);

      const frequencies = [55, 82.41, 110, 164.81];

      frequencies.forEach((frequency, index) => {
        const oscillator =
          this.context!.createOscillator();

        const gain = this.context!.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.detune.value = index * 2;

        gain.gain.value = 0.12 / (index + 1);

        oscillator.connect(gain);
        gain.connect(this.ambient!);

        oscillator.start();

        this.oscillators.push(oscillator);
      });
    }

    await this.context.resume();

    this.setNarrating(this.narrating);
  }

  setNarrating(active: boolean) {
    this.narrating = active;

    if (!this.context || !this.ambient) return;

    this.ambient.gain.setTargetAtTime(
      active ? 0.07 : 0.24,
      this.context.currentTime,
      0.5
    );
  }

  setMuted(muted: boolean) {
    this.muted = muted;

    if (!this.context || !this.master) return;

    this.master.gain.setTargetAtTime(
      muted ? 0 : 0.6,
      this.context.currentTime,
      0.2
    );
  }

  transition() {
    if (!this.context || !this.effects) return;
    if (this.context.state !== "running") return;

    const time = this.context.currentTime;

    const oscillator =
      this.context.createOscillator();

    const gain = this.context.createGain();

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(120, time);

    oscillator.frequency.exponentialRampToValueAtTime(
      520,
      time + 0.8
    );

    gain.gain.setValueAtTime(0.001, time);

    gain.gain.exponentialRampToValueAtTime(
      0.2,
      time + 0.15
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      time + 1.2
    );

    oscillator.connect(gain);
    gain.connect(this.effects);

    oscillator.start(time);
    oscillator.stop(time + 1.3);

    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }

  pause() {
    if (this.context?.state === "running") {
      void this.context.suspend();
    }
  }

  destroy() {
    this.oscillators.forEach((oscillator) => {
      oscillator.stop();
      oscillator.disconnect();
    });

    this.oscillators = [];

    if (this.context) {
      void this.context.close();
    }

    this.context = null;
    this.master = null;
    this.ambient = null;
    this.effects = null;
  }
}

export const cinematicAudio = new CinematicAudio();