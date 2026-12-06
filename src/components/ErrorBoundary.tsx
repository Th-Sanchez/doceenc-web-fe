import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { messages } from "@/i18n/messages";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error:", error, info.componentStack);
  }

  private reset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    const t = messages.errorBoundary;
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] p-6">
        <div role="alert" className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-bold text-primary">{t.title}</h1>
          <p className="text-sm text-muted-foreground">{t.description}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button onClick={this.reset}>{t.retry}</Button>
            <Button variant="outline" onClick={() => window.location.assign("/")}>
              {t.goHome}
            </Button>
          </div>
        </div>
      </main>
    );
  }
}
