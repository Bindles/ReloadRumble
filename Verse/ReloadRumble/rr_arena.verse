using { /Fortnite.com/Devices }
using { /UnrealEngine.com/Temporary/Diagnostics }
using { /UnrealEngine.com/Temporary/SpatialMath }
using { /Verse.org/Simulation }

# ==========================================================================
#  RELOAD RUMBLE - SHATTER YARD  (arena builder)
#
#  This device builds the whole course when the match starts. Place it at
#  the center of the island (0, 0, 0), pick the prop assets, play.
#
#  ONE TABLE, ONE PLAN
#  The `Placements` table below has one row for each prop: part, X, Y, yaw
#  and pitch. `BuildCourse` loops over the table and spawns every row. There
#  is no second list of X/Y positions in this file, so the code and the plan
#  cannot disagree. Z is a per-part field in the Details panel. docs/MAP_COURSE.md
#  and assets/map_course.svg quote the same 80 props and part counts.
#
#  Default table: 80 props.
#   40 container walls (8 sides x 5), 9 platform plates, 4 ramps, 3 decks,
#   9 cover containers, 6 edge cover containers, 3 oil-rig towers,
#   6 lane guide plates (3 from each off-axis deck to its nearest ramp).
#
#  Layout, in cm, 0,0 is the device:
#   - Sealed container wall ring: 5 shipping containers per side, tangent
#     to an octagon with 2587 cm midpoint radius. Corners overlap. Inside
#     is about 49 m across.
#   - Center platform: 3 x 3 solid barn roof metal floor plates at +120 cm,
#     centered, 12.1 m across. Top surface at Z = 128.
#   - 4 ramps, one on each platform edge, 5.12 m wide, rising to Z = 128.
#   - 3 spawn decks at 1900 cm out, 120 degrees apart, centered under the pads.
#   - 6 lane guide plates: 3 from the south-west deck to the west ramp and
#     3 from the north-west deck to the east ramp. The north deck already
#     lines up with the north ramp. The plates are flush with the floor.
#   - 9 cover containers on a 1250 cm ring, with the 4 ramp mouths open.
#   - 6 edge cover containers near the wall at the deck gaps.
#   - 3 oil-rig towers at 1650 cm, 7.7 m tall, between the lanes.
#
#  PIVOTS (checked against the live props)
#   - Shipping container: bounds centered on the actor, base at actor Z.
#     Size 595.5 x 242.5 x 293.4 cm. Long axis is local X.
#   - Platform plate: 512 x 512 x 16 cm, solid top. Origin is on its local
#     -Y edge, so the mesh spans local Y 0..512. Centered rows use
#     Y = center - 256. The lane guides use the same plate and pivot.
#   - Floor ramp: 512 x 512 x 208 cm. Origin is on the low edge, so the
#     mesh spans local Y 0..512 and rises toward local +Y. The high edge
#     top is 200 cm above the actor. RampCenterZ = -72 puts the high edge
#     at Z = 128, flush with the platform top.
#   - Oil-rig tower: 558.5 x 558.5 x 770.7 cm, base at actor Z.
#
#  GUIDES
#   - guide: the wall rows use 520 cm spacing across a 2143 cm side, so end
#     containers overlap at every corner. Do not open a gap in the ring.
#   - warning: the platform plate and ramp assets have edge pivots. A row
#     that treats them as center-pivot props moves the piece 256 cm (plate)
#     or 309 cm (ramp) out of place. Keep the pivot offsets in the rows.
#   - note: the visible ramp starts where the wedge meets the floor at
#     Z = 8 (about 217 cm from its low edge) and rises 120 cm over 295 cm.
#   - note: the lane guides are 512 cm wide, so they read as a walkway, not
#     a thin line. They are flush with the floor (top Z = 8) and meet the
#     ramp mouth. Turn BuildLaneGuides off to remove them.
# ==========================================================================

# The parts the table can place. The part picks the asset, the Z height and
# the on/off switch, so a row only needs a part, a position and a facing.
arena_part := enum:
    Wall
    PlatformPlate
    Deck
    LaneGuide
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
    # ---- sealed container wall ring: 8 sides x 5 containers ----
    # Each side is tangent to the octagon at radius 2587. Spacing 520.
    # Side center 2587, 0
    placement{Part := arena_part.Wall, X := 2587.0, Y := -1040.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := -520.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := 0.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := 520.0, Yaw := 90.0},
    placement{Part := arena_part.Wall, X := 2587.0, Y := 1040.0, Yaw := 90.0},
    # Side center 1829, 1829
    placement{Part := arena_part.Wall, X := 2564.7, Y := 1093.9, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 2197.0, Y := 1461.6, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 1829.3, Y := 1829.3, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 1461.6, Y := 2197.0, Yaw := 135.0},
    placement{Part := arena_part.Wall, X := 1093.9, Y := 2564.7, Yaw := 135.0},
    # Side center 0, 2587
    placement{Part := arena_part.Wall, X := 1040.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := 520.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := 0.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := -520.0, Y := 2587.0, Yaw := 180.0},
    placement{Part := arena_part.Wall, X := -1040.0, Y := 2587.0, Yaw := 180.0},
    # Side center -1829, 1829
    placement{Part := arena_part.Wall, X := -1093.9, Y := 2564.7, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -1461.6, Y := 2197.0, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -1829.3, Y := 1829.3, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -2197.0, Y := 1461.6, Yaw := 225.0},
    placement{Part := arena_part.Wall, X := -2564.7, Y := 1093.9, Yaw := 225.0},
    # Side center -2587, 0
    placement{Part := arena_part.Wall, X := -2587.0, Y := 1040.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := 520.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := 0.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := -520.0, Yaw := 270.0},
    placement{Part := arena_part.Wall, X := -2587.0, Y := -1040.0, Yaw := 270.0},
    # Side center -1829, -1829
    placement{Part := arena_part.Wall, X := -2564.7, Y := -1093.9, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -2197.0, Y := -1461.6, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -1829.3, Y := -1829.3, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -1461.6, Y := -2197.0, Yaw := 315.0},
    placement{Part := arena_part.Wall, X := -1093.9, Y := -2564.7, Yaw := 315.0},
    # Side center 0, -2587
    placement{Part := arena_part.Wall, X := -1040.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := -520.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := 0.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := 520.0, Y := -2587.0, Yaw := 0.0},
    placement{Part := arena_part.Wall, X := 1040.0, Y := -2587.0, Yaw := 0.0},
    # Side center 1829, -1829
    placement{Part := arena_part.Wall, X := 1093.9, Y := -2564.7, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 1461.6, Y := -2197.0, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 1829.3, Y := -1829.3, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 2197.0, Y := -1461.6, Yaw := 45.0},
    placement{Part := arena_part.Wall, X := 2564.7, Y := -1093.9, Yaw := 45.0},

    # ---- center platform: 3 x 3 plates at +120 cm ----
    # Plate origin is its -Y edge, so Y = center - 256. Centers -350, 0, 350.
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := -606.0},
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := -256.0},
    placement{Part := arena_part.PlatformPlate, X := -350.0, Y := 94.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := -606.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := -256.0},
    placement{Part := arena_part.PlatformPlate, X := 0.0, Y := 94.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := -606.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := -256.0},
    placement{Part := arena_part.PlatformPlate, X := 350.0, Y := 94.0},

    # ---- 4 ramps, one on each platform edge ----
    # The ramp high edge is 510 cm from the actor, 2 cm inside the 606 edge.
    # North edge (y=+606): high edge faces -Y, so yaw 180.
    placement{Part := arena_part.Ramp, X := 0.0, Y := 1118.0, Yaw := 180.0},
    # South edge (y=-606): high edge faces +Y, so yaw 0.
    placement{Part := arena_part.Ramp, X := 0.0, Y := -1118.0, Yaw := 0.0},
    # East edge (x=+606): high edge faces -X, so yaw 90.
    placement{Part := arena_part.Ramp, X := 1118.0, Y := 0.0, Yaw := 90.0},
    # West edge (x=-606): high edge faces +X, so yaw 270.
    placement{Part := arena_part.Ramp, X := -1118.0, Y := 0.0, Yaw := 270.0},

    # ---- 3 spawn decks at 1900 cm ----
    # Plate origin is its -Y edge, so Y = deck center - 256.
    placement{Part := arena_part.Deck, X := 0.0, Y := 1644.0},
    placement{Part := arena_part.Deck, X := -1645.0, Y := -1206.0},
    placement{Part := arena_part.Deck, X := 1645.0, Y := -1206.0},

    # ---- 6 lane guide plates: SW deck -> west ramp, NW deck -> east ramp ----
    # Plate origin is its -Y edge, so Y = center - 256. The three plates on
    # each side overlap into a 512 cm wide walkway from the deck to the ramp
    # mouth. The north deck already lines up with the north ramp.
    placement{Part := arena_part.LaneGuide, X := -1513.0, Y := -968.0},
    placement{Part := arena_part.LaneGuide, X := -1381.0, Y := -731.0},
    placement{Part := arena_part.LaneGuide, X := -1250.0, Y := -493.0},
    placement{Part := arena_part.LaneGuide, X := 1513.0, Y := -968.0},
    placement{Part := arena_part.LaneGuide, X := 1381.0, Y := -731.0},
    placement{Part := arena_part.LaneGuide, X := 1250.0, Y := -493.0},

    # ---- 9 cover containers on the 1250 cm ring, ramp mouths open ----
    placement{Part := arena_part.Cover, X := 1175.0, Y := 428.0, Yaw := 20.0},
    placement{Part := arena_part.Cover, X := 625.0, Y := 1083.0, Yaw := 60.0},
    placement{Part := arena_part.Cover, X := -625.0, Y := 1083.0, Yaw := 120.0},
    placement{Part := arena_part.Cover, X := -958.0, Y := 803.0, Yaw := 140.0},
    placement{Part := arena_part.Cover, X := -1175.0, Y := 428.0, Yaw := 160.0},
    placement{Part := arena_part.Cover, X := -958.0, Y := -803.0, Yaw := 220.0},
    placement{Part := arena_part.Cover, X := -625.0, Y := -1083.0, Yaw := 240.0},
    placement{Part := arena_part.Cover, X := 625.0, Y := -1083.0, Yaw := 300.0},
    placement{Part := arena_part.Cover, X := 1175.0, Y := -428.0, Yaw := 340.0},

    # ---- 6 edge cover containers near the wall, at the deck gaps ----
    placement{Part := arena_part.EdgeCover, X := 2100.0, Y := 0.0, Yaw := 0.0},
    placement{Part := arena_part.EdgeCover, X := 1050.0, Y := 1818.0, Yaw := 60.0},
    placement{Part := arena_part.EdgeCover, X := -1050.0, Y := 1818.0, Yaw := 120.0},
    placement{Part := arena_part.EdgeCover, X := -2100.0, Y := 0.0, Yaw := 180.0},
    placement{Part := arena_part.EdgeCover, X := -1050.0, Y := -1818.0, Yaw := 240.0},
    placement{Part := arena_part.EdgeCover, X := 1050.0, Y := -1818.0, Yaw := 300.0},

    # ---- 3 oil-rig towers at 1650 cm, between the lanes ----
    placement{Part := arena_part.Tower, X := 1429.0, Y := 825.0},
    placement{Part := arena_part.Tower, X := -1429.0, Y := 825.0},
    placement{Part := arena_part.Tower, X := 0.0, Y := -1650.0}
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
    # the 40 wall props.
    @editable
    WallYawOffset : float = 0.0

    # Z of the base of a wall prop. 0 sits containers on the floor.
    @editable
    WallCenterZ : float = 0.0

    # Z of the center platform top minus plate half thickness. 120 gives
    # a top surface at Z = 128, 120 cm above the floor.
    @editable
    PlatformCenterZ : float = 120.0

    # Z of the ramp actor. -72 puts the high edge of the 208 cm ramp at
    # Z = 128 and buries its low edge below the floor.
    @editable
    RampCenterZ : float = -72.0

    # Z of the base of a cover container.
    @editable
    CoverCenterZ : float = 0.0

    # Z center of a deck plate. 2 puts the top at Z = 10, under the pads.
    @editable
    DeckCenterZ : float = 2.0

    # Z center of a lane guide plate. 0 puts the top at Z = 8, flush with
    # the floor and the ramp mouth.
    @editable
    LaneCenterZ : float = 0.0

    # Z of the base of a tower.
    @editable
    TowerCenterZ : float = 0.0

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
    BuildLaneGuides : logic = true

    @editable
    BuildCover : logic = true

    @editable
    BuildEdgeCover : logic = true

    @editable
    BuildTowers : logic = true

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
            Print("RR ARENA: table: {CountPart(arena_part.Wall)} wall, {CountPart(arena_part.PlatformPlate)} platform, {CountPart(arena_part.Ramp)} ramp.")
            Print("RR ARENA: table: {CountPart(arena_part.Deck)} deck, {CountPart(arena_part.Cover)} cover, {CountPart(arena_part.EdgeCover)} edge, {CountPart(arena_part.Tower)} tower.")
            Print("RR ARENA: table: {CountPart(arena_part.LaneGuide)} lane guide.")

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
        if (Part = arena_part.PlatformPlate or Part = arena_part.Deck or Part = arena_part.LaneGuide):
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
        else if (Part = arena_part.LaneGuide):
            set Z = LaneCenterZ
        else if (Part = arena_part.Ramp):
            set Z = RampCenterZ
        else if (Part = arena_part.Cover or Part = arena_part.EdgeCover):
            set Z = CoverCenterZ
        else if (Part = arena_part.Tower):
            set Z = TowerCenterZ
        Z

    PartEnabled(Part:arena_part) : logic =
        var Enabled : logic = BuildWalls
        if (Part = arena_part.PlatformPlate):
            set Enabled = BuildCenter
        else if (Part = arena_part.Deck):
            set Enabled = BuildSpawnDecks
        else if (Part = arena_part.LaneGuide):
            set Enabled = BuildLaneGuides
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
        if (Part = arena_part.Wall):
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
