import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";

type ScoringHeaderProps = { title: string; children?: ReactNode };

const ScoringHeader = ({ title, children }: ScoringHeaderProps) => {
  const router = useRouter();
  return (
    <Header
      title={title}
      back={{ label: "Back to matches", onPress: () => router.dismissTo("/") }}
      actions={
        <>
          <IconButton
            icon="reader-outline"
            label="Scorecard"
            onPress={() => router.push("/scorecard")}
          />
          <IconButton
            icon="ellipsis-horizontal"
            label="More options"
            onPress={() => router.push("/match-options")}
          />
        </>
      }
    >
      {children}
    </Header>
  );
};

export default ScoringHeader;
