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
#  - Kill streak banner at 3 or more kills in a row (you do not die between).
#  - Banners at 60, 30 and 10 seconds left.
#  - Player-left banner. If only one player is left, that player wins.
#  - The board shows the goal. The win banner shows the best streak.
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

WentDownText<localizes>(Victim:agent) : message = "{Victim} IS DOWN   RESPAWNING"

MatchPointText<localizes>(Killer:agent) : message = "{Killer} IS ONE KILL FROM VICTORY"

MatchStartText<localizes>(Goal:int) : message = "FIRST TO {Goal}   EVERY KILL RELOADS YOU"

OneMinuteText<localizes> : message = "ONE MINUTE LEFT"

OvertimeText<localizes> : message = "TIME   OVERTIME   NEXT ELIMINATION WINS"

DrawText<localizes> : message = "TIME UP   DRAW"

VictoryText<localizes>(Winner:agent, Score:int, Streak:int) : message = "WINNER   {Winner}   {Score} ELIMINATIONS   MATCH BEST STREAK {Streak}"

JoinedText<localizes>(Player:agent) : message = "{Player} JOINED THE FIGHT"

CatchUpText<localizes>(Player:agent, Tier:int) : message = "{Player} CATCH-UP   TIER {Tier}/5"

RevengeText<localizes>(Killer:agent, Victim:agent) : message = "REVENGE   {Killer} ELIMINATED {Victim}"

StreakText<localizes>(Killer:agent, Streak:int) : message = "{Killer} IS ON FIRE   {Streak} IN A ROW"

PlayerLeftText<localizes>(Player:agent) : message = "{Player} LEFT THE FIGHT"

ThirtyText<localizes> : message = "30 SECONDS LEFT"

TenText<localizes> : message = "10 SECONDS LEFT"

GoldenText<localizes> : message = "GOLDEN GUN   EVERYONE GETS THE TOP GUN"

DoubleText<localizes> : message = "DOUBLE RELOAD   EVERY KILL COUNTS 2"

EventOverText<localizes> : message = "EVENT OVER   BACK TO YOUR OWN GUN"

InboundText<localizes> : message = "YARD EVENT INCOMING"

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

        MatchTimer.Start()

        # A character seen here spawned before the subscriptions above, so its
        # spawn event was missed. Set it up now.
        for (Player : Playspace.GetPlayers()):
            if (set Scores[Player] = 0):
                if (Player.GetFortCharacter[]):
                    SetupFighter(Player)

        RefreshBoard()
        EventHud.Show(MatchStartText(EliminationsToWin), ?DisplayTime := 6.0)
        Print("RELOAD RUMBLE started. First to {EliminationsToWin} eliminations.")

        spawn { MatchClock() }
        if (MatchLengthSeconds > 60.0):
            spawn { OneMinuteWarning() }
        if (MatchLengthSeconds > 45.0):
            spawn { LateWarnings() }
        if (EventsEnabled?):
            spawn { EventLoop() }

    # --------------------------- players ----------------------------

    OnPlayerJoined(Player:player) : void =
        set PlayersJoined = PlayersJoined + 1
        if (Scores[Player]):
            RefreshBoard()
        else if (set Scores[Player] = 0):
            if (set Streaks[Player] = 0) {}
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
        if (GunScore > OwnScore, not EventTier?):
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

    EndSpawnProtection(Character:fort_character)<suspends> : void =
        Sleep(SpawnProtectionSeconds)
        if (Character.IsActive[]):
            Character.SetVulnerability(true)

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
            NewScore := NextScore(OldScore)
            if (set Scores[Killer] = NewScore):
                ReloadFighter(Killer, NewScore)
                set KillTick = KillTick + 1
                if (IsRevenge(Killer, Victim)?):
                    EventHud.Show(RevengeText(Killer, Victim), ?DisplayTime := 3.5)
                else:
                    ShowKillBanner(Killer, Victim, NewScore)
                TrackStreak(Killer, Victim, KillTick)
                RefreshBoard()
                if (NewScore >= EliminationsToWin):
                    EndMatch(Killer)
                else if (Overtime?):
                    EndMatch(Killer)

    # A kill never takes a score past the goal, even during Double Reload.
    NextScore(OldScore:int)<transacts> : int =
        Raw := OldScore + KillValue
        if (Raw > EliminationsToWin):
            EliminationsToWin
        else:
            Raw

    VictimDown(Victim:agent) : void =
        if (set Streaks[Victim] = 0) {}
        if (set LastKiller[Victim] = Victim) {}
        EventHud.Show(WentDownText(Victim), ?DisplayTime := 2.5)

    # ----------------------------- events -------------------------------

    # One random event at FirstEventSeconds, then one every EventGapSeconds.
    EventLoop()<suspends> : void =
        Sleep(FirstEventSeconds)
        loop:
            if (MatchRunning?):
                RunRandomEvent()
            else:
                break
            Sleep(EventGapSeconds)

    RunRandomEvent()<suspends> : void =
        EventHud.Show(InboundText, ?DisplayTime := 2.5)
        Sleep(3.0)
        if (not MatchRunning?):
            return
        if (GetRandomInt(0, 1) = 0):
            set EventTier = option{4}
            EventHud.Show(GoldenText, ?DisplayTime := 4.0)
            RefreshLoadouts()
            Print("RELOAD RUMBLE: event GOLDEN GUN for {GoldenGunSeconds}s.")
            Sleep(GoldenGunSeconds)
            set EventTier = false
            if (MatchRunning?):
                EventHud.Show(EventOverText, ?DisplayTime := 3.0)
                RefreshLoadouts()
                Print("RELOAD RUMBLE: event over.")
        else:
            set KillValue = 2
            EventHud.Show(DoubleText, ?DisplayTime := 4.0)
            Print("RELOAD RUMBLE: event DOUBLE RELOAD for {DoubleReloadSeconds}s.")
            Sleep(DoubleReloadSeconds)
            set KillValue = 1
            if (MatchRunning?):
                EventHud.Show(EventOverText, ?DisplayTime := 3.0)
                Print("RELOAD RUMBLE: event over.")

    # Give every live player the gun for the current event or tier.
    # EffectiveScore keeps the catch-up gun after an event ends.
    RefreshLoadouts() : void =
        for (Player : GetPlayspace().GetPlayers()):
            ApplyLoadout(Player, EffectiveScore(GetScore(Player)))

    # Tier 5 during Golden Gun, otherwise the normal ladder tier.
    LoadoutTierFor(Score:int)<transacts> : int =
        if (EventTier?):
            4
        else:
            TierIndexForScore(Score)

    # Short event name for kill banners, so the event stays visible.
    EventTag() : string =
        if (EventTier?):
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

    # True when the killer was the last player to kill the victim.
    IsRevenge(Killer:agent, Victim:agent)<transacts> : logic =
        if (LastKiller[Victim] = Killer):
            true
        else:
            false

    TrackStreak(Killer:agent, Victim:agent, Tick:int) : void =
        Streak := GetStreak(Killer) + 1
        if (set Streaks[Killer] = Streak):
            if (Streak > BestStreak):
                set BestStreak = Streak
        if (set Streaks[Victim] = 0) {}
        if (set LastKiller[Victim] = Killer) {}
        if (Streak >= 3):
            spawn { ShowStreak(Killer, Streak, Tick) }

    # Show the streak after the kill banner, but only if no newer kill landed.
    ShowStreak(Agent:agent, Streak:int, Tick:int)<suspends> : void =
        Sleep(4.5)
        if (MatchRunning?, KillTick = Tick):
            EventHud.Show(StreakText(Agent, Streak), ?DisplayTime := 2.5)

    # Banner: who killed whom, the reload, the score, the tier and the gun.
    ShowKillBanner(Killer:agent, Victim:agent, Score:int) : void =
        TierIndex := LoadoutTierFor(EffectiveScore(Score))
        Tier := TierIndex + 1
        Gun := WeaponName(TierIndex)
        Tag := EventTag()
        if (FirstBlood?):
            set FirstBlood = false
            EventHud.Show(FirstBloodKillText(Killer, Victim, Score, EliminationsToWin, Tier, Gun, Tag), ?DisplayTime := 4.0)
        else if (Score = EliminationsToWin - 1):
            EventHud.Show(MatchPointText(Killer), ?DisplayTime := 3.0)
        else:
            EventHud.Show(KillText(Killer, Victim, Score, EliminationsToWin, Tier, Gun, Tag), ?DisplayTime := 3.0)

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

    MatchClock()<suspends> : void =
        Sleep(MatchLengthSeconds)
        if (MatchRunning?):
            TimeExpired()

    OneMinuteWarning()<suspends> : void =
        Sleep(MatchLengthSeconds - 60.0)
        if (MatchRunning?):
            EventHud.Show(OneMinuteText, ?DisplayTime := 3.0)

    LateWarnings()<suspends> : void =
        Sleep(MatchLengthSeconds - 30.0)
        if (MatchRunning?):
            EventHud.Show(ThirtyText, ?DisplayTime := 3.0)
        Sleep(20.0)
        if (MatchRunning?):
            EventHud.Show(TenText, ?DisplayTime := 3.0)

    OvertimeClock()<suspends> : void =
        Sleep(120.0)
        if (Overtime?):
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
            spawn { OvertimeClock() }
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

    # ----------------------------- finish ------------------------------

    EndMatch(Winner:agent) : void =
        if (MatchRunning?):
            set MatchRunning = false
            set Overtime = false
            EventHud.Show(VictoryText(Winner, GetScore(Winner), BestStreak), ?DisplayTime := 0.0)
            Print("RELOAD RUMBLE: match over. Best streak {BestStreak}.")
            spawn { FinishGame() }

    # No score, or still tied after overtime: end with a draw.
    EndDraw() : void =
        if (MatchRunning?):
            set MatchRunning = false
            set Overtime = false
            EventHud.Show(DrawText, ?DisplayTime := 0.0)
            Print("RELOAD RUMBLE: time up, draw.")
            spawn { FinishGame() }

    # The winner can leave during the delay. Any current player can end the game.
    FinishGame()<suspends> : void =
        Sleep(3.5)
        if (Player := GetPlayspace().GetPlayers()[0]):
            EndGameDevice.Activate(Player)
