using { /Fortnite.com/Devices }
using { /UnrealEngine.com/Temporary/Diagnostics }
using { /UnrealEngine.com/Temporary/SpatialMath }
using { /Verse.org/Simulation }

# ==========================================================================
#  RELOAD RUMBLE - SHATTER YARD  (arena builder)
#
#  This device builds the whole course when the match starts. Place it at
#  the center of a Blank island (0, 0, 0), pick the five prop assets, play.
#
#  ONE TABLE, ONE PLAN
#  The `Placements` table below has one row for each prop: part, X, Y, yaw
#  and pitch. `BuildCourse` loops over the table and spawns every row. There
#  is no second list of X/Y positions in this file, so the code and the plan
#  cannot disagree. Z is a per-part field in the Details panel. docs/MAP_COURSE.md
#  and assets/map_course.svg quote the same 73 props and part counts.
#
#  Default table: 73 props.
#   32 walls (8 sides x 4), 9 platform plates, 3 ramps, 3 decks,
#   9 cover props, 6 edge cover props, 3 towers, 8 rim panels.
#
#  Layout, in cm, 0,0 is the device:
#   - Octagon wall ring: wall midpoints 2587 cm out, so the inside is about
#     51 m across. The props at the side ends overlap, so the ring is closed.
#   - Center platform at +120 cm, 10.5 m across.
#   - 3 ramps at 700 cm, 3 spawn decks at 1900 cm, 120 degrees apart.
#   - 9 cover props on a 1250 cm ring, 6 more near the wall.
#   - 3 towers at 1650 cm, 8 rim panels at 2400 cm, inside the wall.
#
#  The table does not know the size of your props. It uses 700 cm between
#  wall props and 350 cm between platform plates, so pick props close to
#  those sizes. Z lives in the Details panel, because it depends on where
#  the pivot of each prop sits. See docs/MAP_COURSE.md.
# ==========================================================================

# The parts the table can place. The part picks the asset, the Z height and
# the on/off switch, so a row only needs a part, a position and a facing.
arena_part := enum:
    Wall
    RimWall
    PlatformPlate
    Deck
    Ramp
    Cover
    EdgeCover
    Tower

# One row = one prop.
placement := struct:
    Part : arena_part
    X : float
    Y : float
    Yaw : float = 0.0
    Pitch : float = 0.0

# ------------------------- the placement table ---------------------------
# One row for each prop, in build order. X and Y are cm from the device.
# Yaw is degrees, counter-clockwise, with 0 on +X. Pitch tilts a flat ramp.
# Change a row to move a prop. Add or remove a row to change the count.
Placements()<transacts> : []placement = array{
    # ---- wall ring: 8 sides x 4 props. The side ends overlap. ----
    # Side center 2587, 0
    placement{Part := arena_part.Wall, X := 2587.0, Y := -1072.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := -372.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := 328.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := 1028.0, Yaw := 90.0},
    # Side center 1830, 1830
    placement{Part := arena_part.Wall, X := 2588.0, Y := 1072.0, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 2093.0, Y := 1567.0, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 1598.0, Y := 2062.0, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 1103.0, Y := 2557.0, Yaw := 135.0},
    # Side center 0, 2587
    placement{Part := arena_part.Wall, X := 1072.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := 372.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := -328.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := -1028.0, Y := 2587.0, Yaw := 180.0},
    # Side center -1830, 1830
    placement{Part := arena_part.Wall, X := -1072.0, Y := 2588.0, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -1567.0, Y := 2093.0, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -2062.0, Y := 1598.0, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -2557.0, Y := 1103.0, Yaw := 225.0},
    # Side center -2587, 0
    placement{Part := arena_part.Wall, X := -2587.0, Y := 1072.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := 372.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := -328.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := -1028.0, Yaw := 270.0},
    # Side center -1830, -1830
    placement{Part := arena_part.Wall, X := -2588.0, Y := -1072.0, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -2093.0, Y := -1567.0, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -1598.0, Y := -2062.0, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -1103.0, Y := -2557.0, Yaw := 315.0},
    # Side center 0, -2587
    placement{Part := arena_part.Wall, X := -1072.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := -372.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := 328.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := 1028.0, Y := -2587.0, Yaw := 0.0},
    # Side center 1830, -1830
    placement{Part := arena_part.Wall, X := 1072.0, Y := -2588.0, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 1567.0, Y := -2093.0, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 2062.0, Y := -1598.0, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 2557.0, Y := -1103.0, Yaw := 45.0},

    # ---- center platform: 3 x 3 plates at +120 cm ----
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := -350.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := -350.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := -350.0},
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := 0.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := 0.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := 0.0},
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := 350.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := 350.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := 350.0},

    # ---- 3 ramps, 700 cm out, facing the platform ----
    placement{Part := arena_part.Ramp, X := 606.0, Y := 350.0, Yaw := 210.0, Pitch := 0.0},
    placement{Part := arena_part.Ramp, X := -606.0, Y := 350.0, Yaw := 330.0, Pitch := 0.0},
    placement{Part := arena_part.Ramp, X := 0.0, Y := -700.0, Yaw := 90.0, Pitch := 0.0},

    # ---- 3 spawn decks at 1900 cm ----
    placement{Part := arena_part.Deck, X := 0.0, Y := 1900.0},
    placement{Part := arena_part.Deck, X := -1645.0, Y := -950.0},
    placement{Part := arena_part.Deck, X := 1645.0, Y := -950.0},

    # ---- 9 cover props on the 1250 cm ring, every 40 degrees ----
    placement{Part := arena_part.Cover, X := 1175.0, Y := 428.0, Yaw := 20.0},
    placement{Part := arena_part.Cover, X := 625.0, Y := 1083.0, Yaw := 60.0},
    placement{Part := arena_part.Cover, X := -217.0, Y := 1231.0, Yaw := 100.0},
    placement{Part := arena_part.Cover, X := -958.0, Y := 803.0, Yaw := 140.0},
    placement{Part := arena_part.Cover, X := -1250.0, Y := 0.0, Yaw := 180.0},
    placement{Part := arena_part.Cover, X := -958.0, Y := -803.0, Yaw := 220.0},
    placement{Part := arena_part.Cover, X := -217.0, Y := -1231.0, Yaw := 260.0},
    placement{Part := arena_part.Cover, X := 625.0, Y := -1083.0, Yaw := 300.0},
    placement{Part := arena_part.Cover, X := 1175.0, Y := -428.0, Yaw := 340.0},

    # ---- 6 edge cover props near the wall, at the deck gaps ----
    placement{Part := arena_part.EdgeCover, X := 2100.0, Y := 0.0, Yaw := 0.0},
    placement{Part := arena_part.EdgeCover, X := 1050.0, Y := 1818.0, Yaw := 60.0},
    placement{Part := arena_part.EdgeCover, X := -1050.0, Y := 1818.0, Yaw := 120.0},
    placement{Part := arena_part.EdgeCover, X := -2100.0, Y := 0.0, Yaw := 180.0},
    placement{Part := arena_part.EdgeCover, X := -1050.0, Y := -1818.0, Yaw := 240.0},
    placement{Part := arena_part.EdgeCover, X := 1050.0, Y := -1818.0, Yaw := 300.0},

    # ---- 3 towers at 1650 cm, between the lanes ----
    placement{Part := arena_part.Tower, X := 1429.0, Y := 825.0},
    placement{Part := arena_part.Tower, X := -1429.0, Y := 825.0},
    placement{Part := arena_part.Tower, X := 0.0, Y := -1650.0},

    # ---- 8 rim panels at 2400 cm, inside the wall ----
    placement{Part := arena_part.RimWall, X := 2217.0, Y := 919.0, Yaw := 112.5},
    placement{Part := arena_part.RimWall, X := 919.0, Y := 2217.0, Yaw := 157.5},
    placement{Part := arena_part.RimWall, X := -919.0, Y := 2217.0, Yaw := 202.5},
    placement{Part := arena_part.RimWall, X := -2217.0, Y := 919.0, Yaw := 247.5},
    placement{Part := arena_part.RimWall, X := -2217.0, Y := -919.0, Yaw := 292.5},
    placement{Part := arena_part.RimWall, X := -919.0, Y := -2217.0, Yaw := 337.5},
    placement{Part := arena_part.RimWall, X := 919.0, Y := -2217.0, Yaw := 22.5},
    placement{Part := arena_part.RimWall, X := 2217.0, Y := -919.0, Yaw := 67.5}
}

rr_arena_device := class(creative_device):

    # ---- props to spawn: pick one asset for each ----
    @editable
    WallAsset : creative_prop_asset = DefaultCreativePropAsset

    @editable
    PlateAsset : creative_prop_asset = DefaultCreativePropAsset

    @editable
    RampAsset : creative_prop_asset = DefaultCreativePropAsset

    @editable
    CoverAsset : creative_prop_asset = DefaultCreativePropAsset

    @editable
    TowerAsset : creative_prop_asset = DefaultCreativePropAsset

    # ---- layout tuning ----
    # Add 90 here if your wall prop is wide along its local Y axis. It turns
    # the 32 wall props and the 8 rim panels.
    @editable
    WallYawOffset : float = 0.0

    # Z of the middle of a wall prop. 200 is right for a 4 m tall wall.
    # The rim panels use this value too.
    @editable
    WallCenterZ : float = 200.0

    # Z of the center platform. 120 is above normal jump height, so the 3
    # ramps are the way up. Lower it for a jump-on platform.
    @editable
    PlatformCenterZ : float = 120.0

    @editable
    RampCenterZ : float = 60.0

    @editable
    CoverCenterZ : float = 50.0

    @editable
    DeckCenterZ : float = 10.0

    @editable
    TowerCenterZ : float = 200.0

    # ---- parts on or off ----
    @editable
    BuildWalls : logic = true

    @editable
    BuildCenter : logic = true

    @editable
    BuildRamps : logic = true

    @editable
    BuildSpawnDecks : logic = true

    @editable
    BuildCover : logic = true

    @editable
    BuildEdgeCover : logic = true

    @editable
    BuildTowers : logic = true

    @editable
    BuildRimCover : logic = true

    var Built : logic = false
    var PropCount : int = 0

    # --------------------------- start up ---------------------------

    OnBegin<override>()<suspends> : void =
        if (Built?):
            Print("RR ARENA: the course is already built.")
        else:
            set Built = true
            Origin := GetTransform().Translation
            BuildCourse(Origin)
            # The log quotes the table, so a table change shows up here.
            Print("RR ARENA: {PropCount}/{Placements().Length} props placed. Course ready.")
            Print("RR ARENA: table: {CountPart(arena_part.Wall)} wall, {CountPart(arena_part.RimWall)} rim, {CountPart(arena_part.PlatformPlate)} platform, {CountPart(arena_part.Deck)} deck.")
            Print("RR ARENA: table: {CountPart(arena_part.Ramp)} ramp, {CountPart(arena_part.Cover)} cover, {CountPart(arena_part.EdgeCover)} edge, {CountPart(arena_part.Tower)} tower.")

    # --------------------------- prop helpers --------------------------

    Place(Asset:creative_prop_asset, Origin:vector3, Offset:vector3, Yaw:float, Pitch:float) : void =
        Position := Origin + Offset
        Rotation := MakeRotationFromYawPitchRollDegrees(Yaw, Pitch, 0.0)
        Result := SpawnProp(Asset, Position, Rotation)
        if (Result(0)?):
            set PropCount = PropCount + 1
        else:
            Print("RR ARENA: a prop did not spawn. Check its asset field and the prop budget.")

    # --------------------------- part lookups --------------------------

    # The part picks the asset, so the table has no asset names in it.
    PartAsset(Part:arena_part) : creative_prop_asset =
        var Asset : creative_prop_asset = WallAsset
        if (Part = arena_part.PlatformPlate or Part = arena_part.Deck):
            set Asset = PlateAsset
        else if (Part = arena_part.Ramp):
            set Asset = RampAsset
        else if (Part = arena_part.Cover or Part = arena_part.EdgeCover):
            set Asset = CoverAsset
        else if (Part = arena_part.Tower):
            set Asset = TowerAsset
        Asset

    # Z depends on the pivot of each prop, so it stays in the Details panel.
    PartCenterZ(Part:arena_part) : float =
        var Z : float = WallCenterZ
        if (Part = arena_part.PlatformPlate):
            set Z = PlatformCenterZ
        else if (Part = arena_part.Deck):
            set Z = DeckCenterZ
        else if (Part = arena_part.Ramp):
            set Z = RampCenterZ
        else if (Part = arena_part.Cover or Part = arena_part.EdgeCover):
            set Z = CoverCenterZ
        else if (Part = arena_part.Tower):
            set Z = TowerCenterZ
        Z

    PartEnabled(Part:arena_part) : logic =
        var Enabled : logic = BuildWalls
        if (Part = arena_part.RimWall):
            set Enabled = BuildRimCover
        else if (Part = arena_part.PlatformPlate):
            set Enabled = BuildCenter
        else if (Part = arena_part.Deck):
            set Enabled = BuildSpawnDecks
        else if (Part = arena_part.Ramp):
            set Enabled = BuildRamps
        else if (Part = arena_part.Cover):
            set Enabled = BuildCover
        else if (Part = arena_part.EdgeCover):
            set Enabled = BuildEdgeCover
        else if (Part = arena_part.Tower):
            set Enabled = BuildTowers
        Enabled

    PartYaw(Part:arena_part, Yaw:float) : float =
        var Result : float = Yaw
        if (Part = arena_part.Wall or Part = arena_part.RimWall):
            set Result = Yaw + WallYawOffset
        Result

    # Count the rows for one part. The log uses this to quote the table.
    CountPart(Part:arena_part) : int =
        var Count : int = 0
        for (Row : Placements()):
            if (Row.Part = Part):
                set Count = Count + 1
        Count

    # ----------------------------- build -------------------------------

    # One loop over the table. Every prop comes from one row.
    BuildCourse(Origin:vector3) : void =
        for (Row : Placements()):
            Enabled := PartEnabled(Row.Part)
            if (Enabled?):
                Offset := vector3{X := Row.X, Y := Row.Y, Z := PartCenterZ(Row.Part)}
                Place(PartAsset(Row.Part), Origin, Offset, PartYaw(Row.Part, Row.Yaw), Row.Pitch)
