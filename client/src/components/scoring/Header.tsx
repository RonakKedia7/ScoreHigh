import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import LiveStrip from "@/components/scoring/LiveStrip";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";

type ScoringHeaderProps = { title: string; children?: ReactNode };

const ScoringHeader = ({ title, children }: ScoringHeaderProps) => {
  const router = useRouter();
  return (
    <Header
      title={title}
      back={{ label: "Back to matches", onPress: () => router.dismissTo("/") }}
      actions={[
        <IconButton
          key="scorecard"
          icon="reader-outline"
          label="Scorecard"
          onPress={() => router.navigate("/scorecard")}
        />,
        <IconButton
          key="options"
          icon="ellipsis-horizontal"
          label="More options"
          onPress={() => router.navigate("/match-options")}
        />,
      ]}
    >
      <LiveStrip />
      {children}
    </Header>
  );
};

export default ScoringHeader;
