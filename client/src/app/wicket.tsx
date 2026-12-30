import WicketForm from "@/components/scoring/WicketForm";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Screen from "@/components/ui/Screen";
import { useOpenInnings } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { Redirect, useRouter } from "expo-router";

export default function WicketScreen() {
  const router = useRouter();
  const open = useOpenInnings();
  const scorer = useScorer();
  if (!open) return <Redirect href="/" />;

  return (
    <Screen
      title="Wicket"
      footer={scorer.error ? <ErrorBanner message={scorer.error} /> : undefined}
    >
      <WicketForm
        state={open.state}
        innings={open.innings}
        onError={scorer.setError}
        onSubmit={(delivery) => {
          if (scorer.record(delivery)) router.back();
        }}
      />
    </Screen>
  );
}
