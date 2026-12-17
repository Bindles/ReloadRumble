using { /Fortnite.com/Characters }
using { /Fortnite.com/Devices }
using { /Fortnite.com/Game }
using { /Fortnite.com/Playspaces }
using { /Verse.org/Random }
using { /Verse.org/Simulation }
using { /Verse.org/Verse }
using { /UnrealEngine.com/Temporary/Diagnostics }

# ==========================================================================
#  RELOAD RUMBLE  -  1v1v1
#
#  Rules
#  - 3 players, free for all.
#  - Every elimination heals you to full, refills your shield, and swaps in
#    a fresh copy of your current weapon (that is the "reload").
#  - 5-step weapon ladder. Your tier goes up every 3 eliminations.
#  - Catch-up: if you are more than CatchUpKills behind the leader, you spawn
#    with the gun for CatchUpKills behind. Your score does not change.
#  - First to 15 eliminations wins. 8 minute cap.
#  - If time runs out with a tie, the next elimination wins.
#    If nobody scores for 2 more minutes, the top score wins.
#
#  Extra callouts
#  - REVENGE when you kill the player who last killed you.
#  - Kill streak banner at 3 or more kills in a row (you do not die between):
#    ON FIRE at 3, UNSTOPPABLE at 5, ON A RAMPAGE at 8.
#  - SHUTDOWN when you end a victim's 3+ kill streak.
#  - Banners at 60, 30 and 10 seconds left.
#  - Player-left banner. If only one player is left, that player wins.
#  - The board shows the goal. The win banner shows the best streak.
#  - Leader banner when the top score moves. Event 5-second warning.
#  - HOT ZONE: platform kills count 2 for 25 seconds.
#  - Match recap: score, best streak, revenges and max tier. Rematch in the same session.
#  - Solo Lab: PracticeMode turns off the timer and events and grants a tier.
#  - Career: session wins, kills and best streak (no persistence).
#  - Lane guides: six plates from the off-axis decks to the nearest ramp.
#
#  The map is Shatter Yard. The arena itself comes from rr_arena_device.
#  See docs/MAP_COURSE.md for the course plan.
#
#  Wiring (Details panel of this device)
#  - Spawners        : 6 Player Spawner devices.
#  - LoadoutGranters : 5 Item Granters, tier 1 to tier 5 in order.
#  - LoadoutRemover  : 1 Item Remover, Affected Items = All.
#  - BoardHud        : HUD Message, global scoreboard, top right.
#  - EventHud        : HUD Message, global banner, center.
#  - MatchTimer      : Timer device, countdown, 480 seconds.
#  - EndGameDevice   : End Game device, Activating Team = Any.
# ==========================================================================

# ------------------------------- HUD text ---------------------------------

BoardText1<localizes>(A:agent, ScoreA:int, Goal:int) : message = "SCORE   {A} {ScoreA}   TO {Goal}"

BoardText2<localizes>(A:agent, ScoreA:int, B:agent, ScoreB:int, Goal:int) : message = "SCORE   {A} {ScoreA}  |  {B} {ScoreB}   TO {Goal}"

BoardText3<localizes>(A:agent, ScoreA:int, B:agent, ScoreB:int, C:agent, ScoreC:int, Goal:int) : message = "SCORE   {A} {ScoreA}  |  {B} {ScoreB}  |  {C} {ScoreC}   TO {Goal}"

WaitingText<localizes>(Count:int) : message = "WAITING FOR PLAYERS   {Count}/3"

KillText<localizes>(Killer:agent, Victim:agent, Score:int, Goal:int, Tier:int, Gun:string, Tag:string) : message = "{Killer} ELIMINATED {Victim}   {Score}/{Goal}   TIER {Tier}/5 {Gun}   RELOADED {Tag}"

FirstBloodKillText<localizes>(Killer:agent, Victim:agent, Score:int, Goal:int, Tier:int, Gun:string, Tag:string) : message = "FIRST BLOOD   {Killer} ELIMINATED {Victim}   {Score}/{Goal}   TIER {Tier}/5 {Gun}   RELOADED {Tag}"

ShutdownKillText<localizes>(Killer:agent, Victim:agent, Score:int, Goal:int, Tier:int, Gun:string, Tag:string) : message = "SHUTDOWN   {Killer} ELIMINATED {Victim}   {Score}/{Goal}   TIER {Tier}/5 {Gun}   RELOADED {Tag}"

WentDownText<localizes>(Victim:agent) : message = "{Victim} IS DOWN   RESPAWNING"

MatchPointText<localizes>(Killer:agent) : message = "{Killer} IS ONE KILL FROM VICTORY"

MatchStartText<localizes>(Goal:int) : message = "FIRST TO {Goal}   EVERY KILL RELOADS YOU   TIER UP EVERY 3 KILLS"

OneMinuteText<localizes> : message = "ONE MINUTE LEFT"

OvertimeText<localizes> : message = "TIME   OVERTIME   NEXT ELIMINATION WINS"

DrawText<localizes> : message = "TIME UP   DRAW"

VictoryText<localizes>(Winner:agent, Score:int, Streak:int) : message = "WINNER   {Winner}   {Score} ELIMINATIONS   MATCH BEST STREAK {Streak}"

JoinedText<localizes>(Player:agent) : message = "{Player} JOINED THE FIGHT"

CatchUpText<localizes>(Player:agent, Tier:int) : message = "{Player} CATCH-UP   TIER {Tier}/5"

RevengeText<localizes>(Killer:agent, Victim:agent) : message = "REVENGE   {Killer} ELIMINATED {Victim}"

StreakText<localizes>(Killer:agent, Streak:int) : message = "{Killer} IS ON FIRE   {Streak} IN A ROW"

UnstoppableText<localizes>(Killer:agent, Streak:int) : message = "{Killer} IS UNSTOPPABLE   {Streak} IN A ROW"

RampageText<localizes>(Killer:agent, Streak:int) : message = "{Killer} IS ON A RAMPAGE   {Streak} IN A ROW"

PlayerLeftText<localizes>(Player:agent) : message = "{Player} LEFT THE FIGHT"

ThirtyText<localizes> : message = "30 SECONDS LEFT"

TenText<localizes> : message = "10 SECONDS LEFT"

GoldenText<localizes> : message = "GOLDEN GUN   EVERYONE GETS THE TOP GUN"

DoubleText<localizes> : message = "DOUBLE RELOAD   EVERY KILL COUNTS 2"

EventOverText<localizes> : message = "EVENT OVER   BACK TO YOUR OWN GUN"

InboundText<localizes> : message = "YARD EVENT INCOMING"

HotZoneText<localizes> : message = "HOT ZONE   PLATFORM KILLS COUNT 2"

HotZoneOverText<localizes> : message = "HOT ZONE OVER   BACK TO NORMAL"

PracticeStartText<localizes>(Tier:int) : message = "PRACTICE MODE   TIER {Tier}/5   NO TIMER"

PracticeBoardText<localizes>(Tier:int) : message = "PRACTICE   TIER {Tier}/5   NO TIMER"

LeaderText<localizes>(Player:agent) : message = "{Player} TAKES THE LEAD"

EventFiveText<localizes>(Name:string) : message = "{Name}   5 SECONDS"

RampHintText<localizes> : message = "RAMP AHEAD   FOLLOW THE RED PATH"

LowHealthText<localizes> : message = "LOW HEALTH   FIND COVER"

RematchText<localizes>(Seconds:int) : message = "REMATCH IN {Seconds}s   SAME SESSION"

RecapText3<localizes>(A:agent, ScoreA:int, StreakA:int, RevA:int, TierA:int, B:agent, ScoreB:int, StreakB:int, RevB:int, TierB:int, C:agent, ScoreC:int, StreakC:int, RevC:int, TierC:int) : message = "RECAP   {A} {ScoreA} T{TierA} BEST {StreakA} REV {RevA}   |   {B} {ScoreB} T{TierB} BEST {StreakB} REV {RevB}   |   {C} {ScoreC} T{TierC} BEST {StreakC} REV {RevC}"

RecapText2<localizes>(A:agent, ScoreA:int, StreakA:int, RevA:int, TierA:int, B:agent, ScoreB:int, StreakB:int, RevB:int, TierB:int) : message = "RECAP   {A} {ScoreA} T{TierA} BEST {StreakA} REV {RevA}   |   {B} {ScoreB} T{TierB} BEST {StreakB} REV {RevB}"

RecapText1<localizes>(A:agent, ScoreA:int, StreakA:int, RevA:int, TierA:int) : message = "RECAP   {A} {ScoreA} T{TierA} BEST {StreakA} REV {RevA}"

CareerText3<localizes>(A:agent, WinsA:int, KillsA:int, BestA:int, B:agent, WinsB:int, KillsB:int, BestB:int, C:agent, WinsC:int, KillsC:int, BestC:int) : message = "CAREER   {A} {WinsA}W {KillsA}K BEST {BestA}   |   {B} {WinsB}W {KillsB}K BEST {BestB}   |   {C} {WinsC}W {KillsC}K BEST {BestC}"

CareerText2<localizes>(A:agent, WinsA:int, KillsA:int, BestA:int, B:agent, WinsB:int, KillsB:int, BestB:int) : message = "CAREER   {A} {WinsA}W {KillsA}K BEST {BestA}   |   {B} {WinsB}W {KillsB}K BEST {BestB}"

CareerText1<localizes>(A:agent, WinsA:int, KillsA:int, BestA:int) : message = "CAREER   {A} {WinsA}W {KillsA}K BEST {BestA}"

# ------------------------------- the device --------------------------------

reload_rumble_device := class(creative_device):

    # ---- devices: drag the placed devices into these fields ----
    @editable
    Spawners : []player_spawner_device = array{}

    @editable
    LoadoutGranters : []item_granter_device = array{}

    @editable
    LoadoutRemover : item_remover_device = item_remover_device{}

    @editable
    BoardHud : hud_message_device = hud_message_device{}

    @editable
    EventHud : hud_message_device = hud_message_device{}

    @editable
    MatchTimer : timer_device = timer_device{}

    @editable
    EndGameDevice : end_game_device = end_game_device{}

    # ---- rules ----
    @editable
    EliminationsToWin : int = 15

    @editable
    MatchLengthSeconds : float = 480.0

    @editable
    SpawnProtectionSeconds : float = 2.0

    @editable
    Tier2Kills : int = 3

    @editable
    Tier3Kills : int = 6

    @editable
    Tier4Kills : int = 9

    @editable
    Tier5Kills : int = 12

    @editable
    CatchUpKills : int = 6

    # ---- yard events: random chaos in the middle of a match ----
    @editable
    EventsEnabled : logic = true

    @editable
    FirstEventSeconds : float = 45.0

    @editable
    EventGapSeconds : float = 75.0

    @editable
    GoldenGunSeconds : float = 20.0

    @editable
    DoubleReloadSeconds : float = 30.0

    @editable
    HotZoneSeconds : float = 25.0

    # ---- Solo Lab: no timer, no events, chosen tier ----
    @editable
    PracticeMode : logic = false

    @editable
    PracticeTier : int = 4

    # ---- post-match: recap then a same-session rematch ----
    @editable
    RematchEnabled : logic = true

    @editable
    RematchDelaySeconds : float = 8.0

    # ---- match state ----
    var Scores : [agent]int = map{}
    var ElimSubs : [agent]cancelable = map{}
    var Streaks : [agent]int = map{}
    var LastKiller : [agent]agent = map{}
    var MatchRunning : logic = true
    var Overtime : logic = false
    var FirstBlood : logic = true
    var BestStreak : int = 0
    var PlayersJoined : int = 0
    var KillTick : int = 0
    var EventTier : ?int = false
    var KillValue : int = 1
    var HotZoneActive : logic = false
    var MatchGeneration : int = 0
    var LastTopScore : int = 0
    var BestStreaks : [agent]int = map{}
    var Revenges : [agent]int = map{}
    var MaxTiers : [agent]int = map{}
    var CareerKills : [agent]int = map{}
    var CareerWins : [agent]int = map{}
    var CareerBestStreak : [agent]int = map{}
    var HealthWatchGen : [agent]int = map{}

    # --------------------------- start up ---------------------------

    OnBegin<override>()<suspends> : void =
        if (Spawners.Length = 0):
            Print("RELOAD RUMBLE: no spawners wired. Add 6 Player Spawner devices to Spawners.")
        if (LoadoutGranters.Length < 5):
            Print("RELOAD RUMBLE: wire 5 Item Granters, tier 1 to tier 5, in order.")
        if (Tier5Kills >= EliminationsToWin):
            Print("RELOAD RUMBLE: Tier5Kills must be below EliminationsToWin. Tier 5 will not show.")

        for (Spawner : Spawners):
            Spawner.SpawnedEvent.Subscribe(OnAgentSpawned)

        Playspace := GetPlayspace()
        Playspace.PlayerAddedEvent().Subscribe(OnPlayerJoined)
        Playspace.PlayerRemovedEvent().Subscribe(OnPlayerLeft)

        StartMatch()

    # --------------------------- match start ---------------------------

    # Reset the scores, timer and event state. Called at boot and on a rematch.
    StartMatch() : void =
        set MatchGeneration = MatchGeneration + 1
        set MatchRunning = true
        set Overtime = false
        set FirstBlood = true
        set BestStreak = 0
        set KillTick = 0
        set EventTier = false
        set KillValue = 1
        set HotZoneActive = false
        set LastTopScore = 0
        set Scores = map{}
        set Streaks = map{}
        set LastKiller = map{}
        set BestStreaks = map{}
        set Revenges = map{}
        set MaxTiers = map{}
        for (Player : GetPlayspace().GetPlayers()):
            ResetPlayerMatchState(Player)
        RefreshBoard()
        if (PracticeMode?):
            EventHud.Show(PracticeStartText(PracticeTierIndex() + 1), ?DisplayTime := 6.0)
            Print("RELOAD RUMBLE: practice mode. No timer, no events.")
            for (Player : GetPlayspace().GetPlayers()):
                if (Player.GetFortCharacter[]):
                    SetupFighter(Player)
        else:
            MatchTimer.Reset()
            MatchTimer.Start()
            EventHud.Show(MatchStartText(EliminationsToWin), ?DisplayTime := 6.0)
            Print("RELOAD RUMBLE started. First to {EliminationsToWin} eliminations.")
            Gen := MatchGeneration
            spawn { MatchClock(Gen) }
            if (MatchLengthSeconds > 60.0):
                spawn { OneMinuteWarning(Gen) }
            if (MatchLengthSeconds > 45.0):
                spawn { LateWarnings(Gen) }
            if (EventsEnabled?):
                spawn { EventLoop(Gen) }
            spawn { ShowRampHint(Gen) }
            if (HasCareer()):
                spawn { ShowCareerAfterStart(Gen) }
            for (Player : GetPlayspace().GetPlayers()):
                if (Player.GetFortCharacter[]):
                    SetupFighter(Player)

    ShowRampHint(Gen:int)<suspends> : void =
        Sleep(10.0)
        if (MatchRunning?, Gen = MatchGeneration):
            EventHud.Show(RampHintText, ?DisplayTime := 3.0)

    ShowCareerAfterStart(Gen:int)<suspends> : void =
        Sleep(6.0)
        if (MatchRunning?, Gen = MatchGeneration):
            ShowCareer()

    # --------------------------- players ----------------------------

    # Clear one player's per-match state. Career maps are kept.
    ResetPlayerMatchState(Player:player) : void =
        if (set Scores[Player] = 0) {}
        if (set Streaks[Player] = 0) {}
        if (set LastKiller[Player] = Player) {}
        if (set BestStreaks[Player] = 0) {}
        if (set Revenges[Player] = 0) {}
        if (set MaxTiers[Player] = 0) {}

    OnPlayerJoined(Player:player) : void =
        set PlayersJoined = PlayersJoined + 1
        # A late or returning player starts this match at score 0 with clean
        # streak and revenge state. Career maps are not touched.
        ResetPlayerMatchState(Player)
        RefreshBoard()
        # A late player can already have a character. Give them the right gun.
        if (Player.GetFortCharacter[]):
            SetupFighter(Player)
        if (MatchRunning?):
            EventHud.Show(JoinedText(Player), ?DisplayTime := 3.0)

    OnPlayerLeft(Player:player) : void =
        RefreshBoard()
        if (MatchRunning?):
            EventHud.Show(PlayerLeftText(Player), ?DisplayTime := 3.0)
            CheckLastStanding()

    # The last player in a match that had 2 or more players wins.
    CheckLastStanding() : void =
        if (PlayersJoined >= 2):
            Players := GetPlayspace().GetPlayers()
            if (Players.Length = 1, Winner := Players[0]):
                EndMatch(Winner)

    # ---------------------------- spawning ---------------------------

    OnAgentSpawned(Agent:agent) : void =
        SetupFighter(Agent)
        RefreshBoard()

    SetupFighter(Agent:agent) : void =
        OwnScore := GetScore(Agent)
        GunScore := EffectiveScore(OwnScore)
        ApplyLoadout(Agent, GunScore)
        if (not PracticeMode?, GunScore > OwnScore, not EventTier?):
            EventHud.Show(CatchUpText(Agent, TierIndexForScore(GunScore) + 1), ?DisplayTime := 3.0)
        if (Character := Agent.GetFortCharacter[]):
            Character.SetHealth(Character.GetMaxHealth())
            Character.SetShield(Character.GetMaxShield())
            Character.SetVulnerability(false)
            if (OldSub := ElimSubs[Agent]):
                OldSub.Cancel()
            Sub := Character.EliminatedEvent().Subscribe(OnEliminated)
            if (set ElimSubs[Agent] = Sub) {}
            spawn { EndSpawnProtection(Character) }
            if (set HealthWatchGen[Agent] = GetHealthWatchGen(Agent) + 1) {}
            spawn { WatchHealth(Agent, GetHealthWatchGen(Agent), MatchGeneration) }

    EndSpawnProtection(Character:fort_character)<suspends> : void =
        Sleep(SpawnProtectionSeconds)
        if (Character.IsActive[]):
            Character.SetVulnerability(true)

    # Low-health cue: once per spawn, when health drops below 30 percent.
    WatchHealth(Agent:agent, WatchGen:int, MatchGen:int)<suspends> : void =
        loop:
            Sleep(1.0)
            if (not MatchRunning?):
                break
            if (MatchGen <> MatchGeneration):
                break
            if (WatchGen <> GetHealthWatchGen(Agent)):
                break
            if (Character := Agent.GetFortCharacter[]):
                MaxHealth := Character.GetMaxHealth()
                if (MaxHealth > 0.0, Character.GetHealth() < MaxHealth * 0.3):
                    EventHud.Show(LowHealthText, ?DisplayTime := 1.5)
                    break

    GetHealthWatchGen(Agent:agent)<transacts> : int =
        if (G := HealthWatchGen[Agent]):
            G
        else:
            0

    # --------------------------- eliminations --------------------------

    OnEliminated(Result:elimination_result) : void =
        if (MatchRunning?):
            if (VictimAgent := Result.EliminatedCharacter.GetAgent[]):
                if (KillerCharacter := Result.EliminatingCharacter?):
                    if (KillerAgent := KillerCharacter.GetAgent[]):
                        if (KillerAgent <> VictimAgent):
                            ScoreElimination(KillerAgent, VictimAgent)
                        else:
                            VictimDown(VictimAgent)
                    else:
                        VictimDown(VictimAgent)
                else:
                    VictimDown(VictimAgent)
                spawn { RespawnFallback(VictimAgent) }

    ScoreElimination(Killer:agent, Victim:agent) : void =
        if (MatchRunning?):
            OldScore := GetScore(Killer)
            NewScore := NextScore(OldScore, KillValueFor(Killer))
            if (set Scores[Killer] = NewScore):
                ReloadFighter(Killer, NewScore)
                set KillTick = KillTick + 1
                if (IsRevenge(Killer, Victim)?):
                    if (set Revenges[Killer] = GetRevenges(Killer) + 1) {}
                    EventHud.Show(RevengeText(Killer, Victim), ?DisplayTime := 3.5)
                else:
                    ShowKillBanner(Killer, Victim, NewScore)
                TrackStreak(Killer, Victim, KillTick)
                if (set MaxTiers[Killer] = MaxInt(GetMaxTier(Killer), TierIndexForScore(NewScore) + 1)) {}
                if (set CareerKills[Killer] = GetCareerKills(Killer) + 1) {}
                if (set CareerBestStreak[Killer] = MaxInt(GetCareerBestStreak(Killer), GetStreak(Killer))) {}
                QueueLeader(KillTick, GetStreak(Killer) >= 3)
                RefreshBoard()
                if (not PracticeMode?):
                    if (NewScore >= EliminationsToWin):
                        EndMatch(Killer)
                    else if (Overtime?):
                        EndMatch(Killer)

    # A kill never takes a score past the goal, even during Double Reload.
    # Solo Lab uses a high cap so the score can keep climbing.
    NextScore(OldScore:int, Value:int)<transacts> : int =
        Raw := OldScore + Value
        if (Raw > ScoreCap()):
            ScoreCap()
        else:
            Raw

    ScoreCap()<transacts> : int =
        if (PracticeMode?):
            999
        else:
            EliminationsToWin

    # HOT ZONE doubles a kill only when the killer is on the center platform.
    KillValueFor(Killer:agent)<transacts> : int =
        if (HotZoneActive?, IsOnPlatform(Killer)):
            KillValue * 2
        else:
            KillValue

    IsOnPlatform(Agent:agent)<transacts> : logic =
        if (Character := Agent.GetFortCharacter[]):
            Pos := Character.GetTransform().Translation
            if (Pos.X > -620.0, Pos.X < 620.0, Pos.Y > -620.0, Pos.Y < 620.0, Pos.Z > 120.0):
                true
            else:
                false
        else:
            false

    VictimDown(Victim:agent) : void =
        if (set Streaks[Victim] = 0) {}
        if (set LastKiller[Victim] = Victim) {}
        EventHud.Show(WentDownText(Victim), ?DisplayTime := 2.5)

    # ----------------------------- events -------------------------------

    # One random event at FirstEventSeconds, then one every EventGapSeconds.
    # The 3 s inbound warning is part of the lead time, so FirstEventSeconds
    # and EventGapSeconds are still the time to the event start.
    EventLoop(Gen:int)<suspends> : void =
        Sleep(EventLead(FirstEventSeconds))
        loop:
            if (MatchRunning?, Gen = MatchGeneration):
                RunRandomEvent(Gen)
            else:
                break
            Sleep(EventLead(EventGapSeconds))

    EventLead(Seconds:float)<transacts> : float =
        if (Seconds > 4.0):
            Seconds - 3.0
        else:
            0.0

    RunRandomEvent(Gen:int)<suspends> : void =
        EventHud.Show(InboundText, ?DisplayTime := 2.5)
        Sleep(3.0)
        if (not MatchRunning?):
            return
        if (Gen <> MatchGeneration):
            return
        Roll := GetRandomInt(0, 2)
        if (Roll = 0):
            set EventTier = option{4}
            EventHud.Show(GoldenText, ?DisplayTime := 4.0)
            RefreshLoadouts()
            Print("RELOAD RUMBLE: event GOLDEN GUN for {GoldenGunSeconds}s.")
            spawn { EventFiveWarning(Gen, "GOLDEN GUN", GoldenGunSeconds) }
            Sleep(GoldenGunSeconds)
            if (Gen = MatchGeneration):
                set EventTier = false
                if (MatchRunning?):
                    EventHud.Show(EventOverText, ?DisplayTime := 3.0)
                    RefreshLoadouts()
                    Print("RELOAD RUMBLE: event over.")
        else if (Roll = 1):
            set KillValue = 2
            EventHud.Show(DoubleText, ?DisplayTime := 4.0)
            Print("RELOAD RUMBLE: event DOUBLE RELOAD for {DoubleReloadSeconds}s.")
            spawn { EventFiveWarning(Gen, "DOUBLE RELOAD", DoubleReloadSeconds) }
            Sleep(DoubleReloadSeconds)
            if (Gen = MatchGeneration):
                set KillValue = 1
                if (MatchRunning?):
                    EventHud.Show(EventOverText, ?DisplayTime := 3.0)
                    Print("RELOAD RUMBLE: event over.")
        else:
            set HotZoneActive = true
            EventHud.Show(HotZoneText, ?DisplayTime := 4.0)
            Print("RELOAD RUMBLE: event HOT ZONE for {HotZoneSeconds}s.")
            spawn { EventFiveWarning(Gen, "HOT ZONE", HotZoneSeconds) }
            Sleep(HotZoneSeconds)
            if (Gen = MatchGeneration):
                set HotZoneActive = false
                if (MatchRunning?):
                    EventHud.Show(HotZoneOverText, ?DisplayTime := 3.0)
                    Print("RELOAD RUMBLE: event over.")

    EventFiveWarning(Gen:int, Name:string, Duration:float)<suspends> : void =
        if (Duration > 6.0):
            Sleep(Duration - 5.0)
            if (MatchRunning?, Gen = MatchGeneration):
                EventHud.Show(EventFiveText(Name), ?DisplayTime := 2.5)

    # Give every live player the gun for the current event or tier.
    # EffectiveScore keeps the catch-up gun after an event ends.
    RefreshLoadouts() : void =
        for (Player : GetPlayspace().GetPlayers()):
            ApplyLoadout(Player, EffectiveScore(GetScore(Player)))

    # Tier 5 during Golden Gun, otherwise the normal ladder tier.
    LoadoutTierFor(Score:int)<transacts> : int =
        if (PracticeMode?):
            PracticeTierIndex()
        else if (EventTier?):
            4
        else:
            TierIndexForScore(Score)

    PracticeTierIndex()<transacts> : int =
        if (PracticeTier < 0):
            0
        else if (PracticeTier > 4):
            4
        else:
            PracticeTier

    # Short event name for kill banners, so the event stays visible.
    EventTag() : string =
        if (HotZoneActive?):
            "HOT ZONE"
        else if (EventTier?):
            "GOLDEN GUN"
        else if (KillValue > 1):
            "DOUBLE RELOAD"
        else:
            ""

    # ---------------------------- streaks ------------------------------

    GetStreak(Agent:agent)<transacts> : int =
        if (S := Streaks[Agent]):
            S
        else:
            0

    # True when the victim was the last player to kill the killer.
    IsRevenge(Killer:agent, Victim:agent)<transacts> : logic =
        if (LastKiller[Killer] = Victim):
            true
        else:
            false

    TrackStreak(Killer:agent, Victim:agent, Tick:int) : void =
        Streak := GetStreak(Killer) + 1
        if (set Streaks[Killer] = Streak):
            if (Streak > BestStreak):
                set BestStreak = Streak
            if (set BestStreaks[Killer] = MaxInt(GetBestStreak(Killer), Streak)) {}
        if (set Streaks[Victim] = 0) {}
        if (set LastKiller[Victim] = Killer) {}
        if (Streak >= 3):
            spawn { ShowStreak(Killer, Streak, Tick, MatchGeneration) }

    # Show the streak after the kill banner, but only in the same match, if no
    # newer kill landed, and if the player still has that streak.
    ShowStreak(Agent:agent, Streak:int, Tick:int, Gen:int)<suspends> : void =
        Sleep(4.5)
        if (MatchRunning?, Gen = MatchGeneration, KillTick = Tick, GetStreak(Agent) = Streak):
            if (Streak >= 8):
                EventHud.Show(RampageText(Agent, Streak), ?DisplayTime := 2.5)
            else if (Streak >= 5):
                EventHud.Show(UnstoppableText(Agent, Streak), ?DisplayTime := 2.5)
            else:
                EventHud.Show(StreakText(Agent, Streak), ?DisplayTime := 2.5)

    # Banner: who killed whom, the reload, the score, the tier and the gun.
    ShowKillBanner(Killer:agent, Victim:agent, Score:int) : void =
        TierIndex := LoadoutTierFor(EffectiveScore(Score))
        Tier := TierIndex + 1
        Gun := WeaponName(TierIndex)
        Tag := EventTag()
        if (FirstBlood?):
            set FirstBlood = false
            EventHud.Show(FirstBloodKillText(Killer, Victim, Score, ScoreCap(), Tier, Gun, Tag), ?DisplayTime := 4.0)
        else if (not PracticeMode?, Score = EliminationsToWin - 1):
            EventHud.Show(MatchPointText(Killer), ?DisplayTime := 3.0)
        else if (GetStreak(Victim) >= 3):
            EventHud.Show(ShutdownKillText(Killer, Victim, Score, ScoreCap(), Tier, Gun, Tag), ?DisplayTime := 3.0)
        else:
            EventHud.Show(KillText(Killer, Victim, Score, ScoreCap(), Tier, Gun, Tag), ?DisplayTime := 3.0)

    # The reload: full health, full shield, fresh weapon at your current tier.
    ReloadFighter(Agent:agent, Score:int) : void =
        if (Character := Agent.GetFortCharacter[]):
            Character.SetHealth(Character.GetMaxHealth())
            Character.SetShield(Character.GetMaxShield())
        ApplyLoadout(Agent, EffectiveScore(Score))

    # ---------------------------- respawn -----------------------------

    # Fallback if the island does not bring the player back on its own.
    RespawnFallback(Agent:agent)<suspends> : void =
        Sleep(6.0)
        if (MatchRunning?, Player := player[Agent], IsAwaitingRespawn(Player)?):
            ForceSpawn(Player)

    IsAwaitingRespawn(Player:player)<transacts> : logic =
        if (Player.GetFortCharacter[]):
            false
        else:
            true

    ForceSpawn(Player:player) : void =
        if (Spawners.Length > 0):
            if (Spawner := Spawners[GetRandomInt(0, Spawners.Length - 1)]):
                Spawner.SpawnPlayer(Player)

    # ----------------------------- loadout ----------------------------

    ApplyLoadout(Agent:agent, Score:int) : void =
        LoadoutRemover.Remove(Agent)
        if (Granter := LoadoutGranters[LoadoutTierFor(Score)]):
            Granter.GrantItem(Agent)

    # Spawn gun floor for players far behind the leader. Score is unchanged.
    EffectiveScore(OwnScore:int)<transacts> : int =
        if (CatchUpKills <= 0):
            OwnScore
        else:
            FloorScore := GetTopScore() - CatchUpKills
            if (FloorScore > OwnScore):
                FloorScore
            else:
                OwnScore

    TierIndexForScore(Score:int)<transacts> : int =
        if (Score >= Tier5Kills):
            4
        else if (Score >= Tier4Kills):
            3
        else if (Score >= Tier3Kills):
            2
        else if (Score >= Tier2Kills):
            1
        else:
            0

    # Short gun name for tier 0 to 4. Used in the kill banner.
    WeaponName(TierIndex:int) : string =
        if (TierIndex <= 0):
            "PISTOL"
        else if (TierIndex = 1):
            "SMG"
        else if (TierIndex = 2):
            "SHOTGUN"
        else if (TierIndex = 3):
            "RIFLE"
        else:
            "PUMP"

    GetScore(Agent:agent)<transacts> : int =
        if (Score := Scores[Agent]):
            Score
        else:
            0

    # ------------------------------- HUD -------------------------------

    RefreshBoard() : void =
        if (PracticeMode?):
            BoardHud.Show(PracticeBoardText(PracticeTierIndex() + 1), ?DisplayTime := 0.0)
        else:
            Players := GetPlayspace().GetPlayers()
            if (A := Players[0], B := Players[1], C := Players[2]):
                BoardHud.Show(BoardText3(A, GetScore(A), B, GetScore(B), C, GetScore(C), EliminationsToWin), ?DisplayTime := 0.0)
            else if (A := Players[0], B := Players[1]):
                BoardHud.Show(BoardText2(A, GetScore(A), B, GetScore(B), EliminationsToWin), ?DisplayTime := 0.0)
            else if (A := Players[0]):
                BoardHud.Show(BoardText1(A, GetScore(A), EliminationsToWin), ?DisplayTime := 0.0)
            else:
                BoardHud.Show(WaitingText(Players.Length), ?DisplayTime := 0.0)

    # ------------------------------ clock ------------------------------

    MatchClock(Gen:int)<suspends> : void =
        Sleep(MatchLengthSeconds)
        if (MatchRunning?, Gen = MatchGeneration):
            TimeExpired()

    OneMinuteWarning(Gen:int)<suspends> : void =
        Sleep(MatchLengthSeconds - 60.0)
        if (MatchRunning?, Gen = MatchGeneration):
            EventHud.Show(OneMinuteText, ?DisplayTime := 3.0)

    LateWarnings(Gen:int)<suspends> : void =
        Sleep(MatchLengthSeconds - 30.0)
        if (MatchRunning?, Gen = MatchGeneration):
            EventHud.Show(ThirtyText, ?DisplayTime := 3.0)
        Sleep(20.0)
        if (MatchRunning?, Gen = MatchGeneration):
            EventHud.Show(TenText, ?DisplayTime := 3.0)

    OvertimeClock(Gen:int)<suspends> : void =
        Sleep(120.0)
        if (Overtime?, Gen = MatchGeneration):
            TopScore := GetTopScore()
            if (CountPlayersAtScore(TopScore) > 1):
                EndDraw()
            else:
                if (Leader := FindPlayerWithScore(TopScore)?):
                    EndMatch(Leader)
                else:
                    EndDraw()

    TimeExpired() : void =
        TopScore := GetTopScore()
        if (TopScore <= 0):
            EndDraw()
        else if (CountPlayersAtScore(TopScore) > 1):
            set Overtime = true
            EventHud.Show(OvertimeText, ?DisplayTime := 5.0)
            spawn { OvertimeClock(MatchGeneration) }
        else:
            if (Leader := FindPlayerWithScore(TopScore)?):
                EndMatch(Leader)
            else:
                EndDraw()

    # --------------------------- standings -----------------------------

    GetTopScore()<transacts> : int =
        var Best : int = -1
        for (Player : GetPlayspace().GetPlayers()):
            Score := GetScore(Player)
            if (Score > Best):
                set Best = Score
        Best

    CountPlayersAtScore(Target:int)<transacts> : int =
        var Count : int = 0
        for (Player : GetPlayspace().GetPlayers()):
            if (GetScore(Player) = Target):
                set Count = Count + 1
        Count

    FindPlayerWithScore(Target:int)<transacts> : ?player =
        for (Player : GetPlayspace().GetPlayers()):
            if (GetScore(Player) = Target):
                return option{Player}
        false

    # ----------------------------- recap -------------------------------

    ShowRecap() : void =
        Players := GetPlayspace().GetPlayers()
        if (A := Players[0], B := Players[1], C := Players[2]):
            EventHud.Show(RecapText3(A, GetScore(A), GetBestStreak(A), GetRevenges(A), GetMaxTier(A), B, GetScore(B), GetBestStreak(B), GetRevenges(B), GetMaxTier(B), C, GetScore(C), GetBestStreak(C), GetRevenges(C), GetMaxTier(C)), ?DisplayTime := 0.0)
        else if (A := Players[0], B := Players[1]):
            EventHud.Show(RecapText2(A, GetScore(A), GetBestStreak(A), GetRevenges(A), GetMaxTier(A), B, GetScore(B), GetBestStreak(B), GetRevenges(B), GetMaxTier(B)), ?DisplayTime := 0.0)
        else if (A := Players[0]):
            EventHud.Show(RecapText1(A, GetScore(A), GetBestStreak(A), GetRevenges(A), GetMaxTier(A)), ?DisplayTime := 0.0)

    ShowCareer() : void =
        Players := GetPlayspace().GetPlayers()
        if (A := Players[0], B := Players[1], C := Players[2]):
            EventHud.Show(CareerText3(A, GetCareerWins(A), GetCareerKills(A), GetCareerBestStreak(A), B, GetCareerWins(B), GetCareerKills(B), GetCareerBestStreak(B), C, GetCareerWins(C), GetCareerKills(C), GetCareerBestStreak(C)), ?DisplayTime := 0.0)
        else if (A := Players[0], B := Players[1]):
            EventHud.Show(CareerText2(A, GetCareerWins(A), GetCareerKills(A), GetCareerBestStreak(A), B, GetCareerWins(B), GetCareerKills(B), GetCareerBestStreak(B)), ?DisplayTime := 0.0)
        else if (A := Players[0]):
            EventHud.Show(CareerText1(A, GetCareerWins(A), GetCareerKills(A), GetCareerBestStreak(A)), ?DisplayTime := 0.0)

    HasCareer()<transacts> : logic =
        for (Player : GetPlayspace().GetPlayers()):
            if (GetCareerKills(Player) > 0):
                return true
        false

    GetBestStreak(Agent:agent)<transacts> : int =
        if (S := BestStreaks[Agent]):
            S
        else:
            0

    GetRevenges(Agent:agent)<transacts> : int =
        if (S := Revenges[Agent]):
            S
        else:
            0

    GetMaxTier(Agent:agent)<transacts> : int =
        if (S := MaxTiers[Agent]):
            S
        else:
            0

    GetCareerKills(Agent:agent)<transacts> : int =
        if (S := CareerKills[Agent]):
            S
        else:
            0

    GetCareerWins(Agent:agent)<transacts> : int =
        if (S := CareerWins[Agent]):
            S
        else:
            0

    GetCareerBestStreak(Agent:agent)<transacts> : int =
        if (S := CareerBestStreak[Agent]):
            S
        else:
            0

    MaxInt(A:int, B:int)<transacts> : int =
        if (A > B):
            A
        else:
            B

    # Queue the leader banner for after the kill banner. When the same kill also
    # earns a streak banner, the leader banner waits for that too.
    QueueLeader(Tick:int, AfterStreak:logic) : void =
        Top := GetTopScore()
        if (Top > LastTopScore):
            set LastTopScore = Top
            if (AfterStreak?):
                spawn { ShowLeaderBanner(Tick, MatchGeneration, 7.2) }
            else:
                spawn { ShowLeaderBanner(Tick, MatchGeneration, 4.5) }

    # Show the leader only if the same match is running and no newer kill landed.
    ShowLeaderBanner(Tick:int, Gen:int, Delay:float)<suspends> : void =
        Sleep(Delay)
        if (MatchRunning?, Gen = MatchGeneration, KillTick = Tick):
            Top := GetTopScore()
            if (Top > 0, Leader := FindPlayerWithScore(Top)?):
                EventHud.Show(LeaderText(Leader), ?DisplayTime := 2.5)

    # ----------------------------- finish ------------------------------

    EndMatch(Winner:agent) : void =
        if (not PracticeMode?):
            if (MatchRunning?):
                set MatchRunning = false
                set Overtime = false
                if (set CareerWins[Winner] = GetCareerWins(Winner) + 1) {}
                EventHud.Show(VictoryText(Winner, GetScore(Winner), BestStreak), ?DisplayTime := 0.0)
                Print("RELOAD RUMBLE: match over. Best streak {BestStreak}.")
                spawn { PostMatch(MatchGeneration) }

    # No score, or still tied after overtime: end with a draw.
    EndDraw() : void =
        if (not PracticeMode?):
            if (MatchRunning?):
                set MatchRunning = false
                set Overtime = false
                EventHud.Show(DrawText, ?DisplayTime := 0.0)
                Print("RELOAD RUMBLE: time up, draw.")
                spawn { PostMatch(MatchGeneration) }

    # Recap, then a rematch in the same session or the end game.
    PostMatch(Gen:int)<suspends> : void =
        Sleep(1.5)
        if (Gen = MatchGeneration, not MatchRunning?):
            ShowRecap()
            Sleep(RecapHold())
            if (Gen = MatchGeneration, not MatchRunning?):
                if (RematchEnabled?):
                    EventHud.Show(RematchText(3), ?DisplayTime := 0.0)
                    Sleep(3.0)
                    if (Gen = MatchGeneration, not MatchRunning?):
                        StartMatch()
                else:
                    FinishGame(Gen)

    RecapHold()<transacts> : float =
        if (RematchDelaySeconds - 4.5 < 0.5):
            0.5
        else:
            RematchDelaySeconds - 4.5

    # The winner can leave during the delay. Any current player can end the game.
    FinishGame(Gen:int)<suspends> : void =
        Sleep(3.5)
        if (Gen = MatchGeneration):
            if (Player := GetPlayspace().GetPlayers()[0]):
                EndGameDevice.Activate(Player)
