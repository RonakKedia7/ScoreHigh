import BatterSlip from "@/components/scoring/BatterSlip";
import Button from "@/components/ui/Button";
import Screen from "@/components/ui/Screen";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import PlayerField from "@/components/ui/PlayerField";
import SwitchRow from "@/components/ui/SwitchRow";
import {
  possibleWickets,
  type Delivery,
  type Fielder,
  type Innings,
  type MatchState,
  type OutBatter,
  type PlayerRef,
  type WicketChoice,
} from "@scorehigh/engine";
import { batterName } from "@/hooks/useOpenInnings";
import { makeDelivery, type BallKind, type RunsFrom } from "@/utils/deliveries";
import { newId } from "@/utils/newId";
import { NO_CHOICE, resolvePlayer, type PlayerChoice } from "@/utils/players";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

const LABELS: Record<WicketChoice, string> = {
  bowled: "Bowled",
  caught: "Caught",
  lbw: "LBW",
  runOut: "Run out",
  stumped: "Stumped",
  hitWicket: "Hit wicket",
  obstructingField: "Obstructing the field",
  obstructedCatch: "Obstructed a catch",
  hitBallTwice: "Hit the ball twice",
};

const COMMON: WicketChoice[] = [
  "bowled",
  "caught",
  "lbw",
  "runOut",
  "stumped",
  "hitWicket",
];

const KINDS: { value: BallKind; label: string }[] = [
  { value: "fair", label: "Normal" },
  { value: "wide", label: "Wide" },
  { value: "noBall", label: "No ball" },
];

const toOption = (value: WicketChoice) => ({ value, label: LABELS[value] });

type FielderChoice = PlayerChoice & { substitute: boolean };
const NO_FIELDER: FielderChoice = { ...NO_CHOICE, substitute: false };

type FielderCardProps = {
  title: string;
  team: PlayerRef[];
  bowlerId: string;
  value: FielderChoice;
  onChange: (value: FielderChoice) => void;
};

const FielderCard = ({
  title,
  team,
  bowlerId,
  value,
  onChange,
}: FielderCardProps) => (
  <Section title={title}>
    <PlayerField
      players={value.substitute ? [] : team}
      value={value}
      onChange={(choice) => onChange({ ...value, ...choice })}
      placeholder={value.substitute ? "Substitute's name" : "New fielder name"}
      noteFor={({ id }) => (id === bowlerId ? "bowler" : null)}
    />
    <View className="mt-3">
      <SwitchRow
        label="Substitute fielder"
        value={value.substitute}
        onChange={(substitute) => onChange({ ...NO_FIELDER, substitute })}
      />
    </View>
  </Section>
);

type WicketFormProps = {
  state: MatchState;
  innings: Innings;
  error: string | null;
  onSubmit: (delivery: Delivery) => void;
  onError: (reason: string | null) => void;
};

const WicketForm = ({
  state,
  innings,
  error,
  onSubmit,
  onError,
}: WicketFormProps) => {
  const { wide, noBall } = state.match.rules;
  const team = state.players[innings.bowlingTeam];
  const bowlerId = innings.overs.at(-1)!.bowlerIds.at(-1)!;

  const [kind, setKind] = useState<BallKind>("fair");
  const [how, setHow] = useState<WicketChoice>(
    possibleWickets("fair", innings.freeHit)[0],
  );
  const [showRare, setShowRare] = useState(false);
  const [fielder, setFielder] = useState(NO_FIELDER);
  const [helper, setHelper] = useState(NO_FIELDER);
  const [out, setOut] = useState<OutBatter>("striker");
  const [ran, setRan] = useState(0);
  const [runsFrom, setRunsFrom] = useState<RunsFrom>("bat");
  const [crossed, setCrossed] = useState(false);
  const [newBatterFaces, setNewBatterFaces] = useState(true);

  const wickets = possibleWickets(kind, innings.freeHit);
  const isCommon = (value: WicketChoice) => COMMON.includes(value);
  const common = wickets.filter(isCommon);
  const rare = wickets.filter((value) => !isCommon(value));
  const kinds = KINDS.filter(
    ({ value }) =>
      value === "fair" || (value === "wide" ? wide.enabled : noBall.enabled),
  );
  const running = how === "runOut" || how === "obstructingField";
  const needsFielder = how === "caught" || how === "stumped";

  const changeKind = (next: BallKind) => {
    setKind(next);
    const possible = possibleWickets(next, innings.freeHit);
    if (!possible.includes(how)) setHow(possible[0]);
  };

  const toFielder = (choice: FielderChoice, known: PlayerRef[]): Fielder =>
    choice.substitute
      ? { id: newId(), name: choice.name.trim(), substitute: true }
      : { ...resolvePlayer(known, choice), substitute: false };

  const handleSubmit = () => {
    onError(null);
    const first = fielder.name.trim() ? toFielder(fielder, team) : null;
    if (needsFielder && !first) {
      return onError(
        how === "caught" ? "Choose who took the catch." : "Choose the keeper.",
      );
    }
    const second =
      how === "runOut" && helper.name.trim()
        ? toFielder(helper, first ? [...team, first] : team)
        : null;

    const wicket = (): Delivery["wicket"] => {
      switch (how) {
        case "caught":
          return { how, fielder: first! };
        case "stumped":
          return { how, keeper: first! };
        case "obstructedCatch":
          return {
            how,
            nextToFace: newBatterFaces ? "newBatter" : "notOutBatter",
          };
        case "runOut":
          return {
            how,
            out,
            crossed,
            fielders: [first, second].filter((f) => f !== null),
          };
        case "obstructingField":
          return { how, out, crossed };
        default:
          return { how };
      }
    };

    onSubmit(
      makeDelivery({
        kind,
        runsFrom,
        runs: running ? { ran, short: 0, boundary: 0 } : null,
        wicket: wicket(),
      }),
    );
  };

  const striker = batterName(innings, innings.strikerId);
  const nonStriker = batterName(innings, innings.nonStrikerId);
  const nonStrikerOut = running && out === "nonStriker";
  const outId = nonStrikerOut ? innings.nonStrikerId : innings.strikerId;
  const leaving = innings.batters.find(({ player }) => player.id === outId);
  const bowler = innings.bowlers.find(({ player }) => player.id === bowlerId)!;

  return (
    <Screen
      title="Wicket"
      footer={
        <>
          <ErrorBanner message={error} />
          <Button
            label="Record Wicket"
            variant="danger"
            onPress={handleSubmit}
          />
        </>
      }
    >
      {leaving ? (
        <BatterSlip
          name={leaving.player.name}
          note={
            nonStrikerOut
              ? "At the bowler's end"
              : `Facing ${bowler.player.name}`
          }
          runs={leaving.runs}
          balls={leaving.balls}
        />
      ) : null}
      {innings.freeHit ? (
        <Text className="mb-4 text-sm font-bold text-brassDark">
          Free hit: only the ways of being out off a no-ball count.
        </Text>
      ) : null}

      <Section title="How Out">
        <Choices
          columns={3}
          options={common.map(toOption)}
          value={how}
          onChange={setHow}
        />
        {showRare || !isCommon(how) ? (
          <View className="mt-2">
            <Choices
              options={rare.map(toOption)}
              value={how}
              onChange={setHow}
            />
          </View>
        ) : rare.length > 0 ? (
          <Button
            label="More Ways Out"
            variant="quiet"
            className="-mb-4 mt-1"
            onPress={() => setShowRare(true)}
          />
        ) : null}
      </Section>

      {kinds.length > 1 ? (
        <Section title="Ball">
          <Choices
            columns={kinds.length}
            options={kinds}
            value={kind}
            onChange={changeKind}
          />
        </Section>
      ) : null}

      {running ? (
        <>
          <Section title="Who Is Out">
            <Choices
              options={[
                { value: "striker", label: `${striker} (striker)` },
                ...(innings.nonStrikerId
                  ? [{ value: "nonStriker" as const, label: nonStriker }]
                  : []),
              ]}
              value={out}
              onChange={setOut}
            />
          </Section>
          <Section title="Completed Runs">
            <Choices
              columns={4}
              options={[0, 1, 2, 3].map((value) => ({
                value,
                label: String(value),
              }))}
              value={ran}
              onChange={setRan}
            />
            {kind !== "wide" && ran > 0 ? (
              <View className="mt-4">
                <Choices
                  columns={3}
                  options={[
                    { value: "bat", label: "Bat" },
                    { value: "bye", label: "Byes" },
                    { value: "legBye", label: "Leg byes" },
                  ]}
                  value={runsFrom}
                  onChange={setRunsFrom}
                />
              </View>
            ) : null}
            <View className="mt-4">
              <SwitchRow
                label="Batters had crossed"
                hint="On the run they didn't finish"
                value={crossed}
                onChange={setCrossed}
              />
            </View>
          </Section>
        </>
      ) : null}

      {needsFielder || how === "runOut" ? (
        <FielderCard
          key={how}
          title={
            how === "stumped"
              ? "Keeper"
              : how === "caught"
                ? "Caught By"
                : "Fielder (optional)"
          }
          team={team}
          bowlerId={bowlerId}
          value={fielder}
          onChange={setFielder}
        />
      ) : null}
      {how === "runOut" && fielder.name.trim() ? (
        <FielderCard
          title="Second Fielder (optional)"
          team={team.filter(({ id }) => id !== fielder.id)}
          bowlerId={bowlerId}
          value={helper}
          onChange={setHelper}
        />
      ) : null}

      {how === "obstructedCatch" ? (
        <Section title="Who Faces Next">
          <Text className="mb-3 text-sm text-muted">
            The fielding captain chooses.
          </Text>
          <Choices
            options={[
              { value: true, label: "New batter" },
              { value: false, label: nonStriker || "Other batter" },
            ]}
            value={newBatterFaces}
            onChange={setNewBatterFaces}
          />
        </Section>
      ) : null}
    </Screen>
  );
};

export default WicketForm;
