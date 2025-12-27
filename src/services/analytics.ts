/**
 * Analytics Service
 * Tracks user interactions for MVP validation
 * Currently logs to console, ready to connect to backend
 */

interface AnalyticsEvent {
  event: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}
class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private sessionStart: Date = new Date();
  track(event: string, metadata?: Record<string, any>) {
    const analyticsEvent: AnalyticsEvent = {
      event,
      timestamp: new Date(),
      metadata
    };
    this.events.push(analyticsEvent);

    // Log to console for now
    console.log('[Analytics]', event, metadata);

    // TODO: Send to backend when ready
    // this.sendToBackend(analyticsEvent);
  }

  // Track specific actions
  trackVoiceStart() {
    this.track('voice_dictation_started');
  }
  trackVoiceStop(durationSeconds: number) {
    this.track('voice_dictation_stopped', {
      durationSeconds
    });
  }
  trackAIProcess(inputLength: number, role: string) {
    this.track('ai_process_triggered', {
      inputLength,
      role
    });
  }
  trackCopy(type: 'hce' | 'whatsapp') {
    this.track('copy_to_clipboard', {
      type
    });
  }
  trackLogin(role: string) {
    this.track('user_login', {
      role
    });
  }
  trackPageView(page: string) {
    this.track('page_view', {
      page
    });
  }

  // Get session summary
  getSessionSummary() {
    const sessionDuration = (new Date().getTime() - this.sessionStart.getTime()) / 1000;
    return {
      sessionDuration,
      totalEvents: this.events.length,
      voiceUsage: this.events.filter(e => e.event.includes('voice')).length,
      aiProcessCount: this.events.filter(e => e.event === 'ai_process_triggered').length,
      copyCount: this.events.filter(e => e.event === 'copy_to_clipboard').length
    };
  }
}
export const analytics = new AnalyticsService();