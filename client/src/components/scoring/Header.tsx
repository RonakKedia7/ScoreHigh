import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import { useRouter } from "expo-router";

const ScoringHeader = () => {
  const router = useRouter();
  return (
    <Header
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
    />
  );
};

export default ScoringHeader;
