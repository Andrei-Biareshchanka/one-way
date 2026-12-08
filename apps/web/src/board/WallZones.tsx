import type { Wall } from "@one-way/core";

import { getWallSpots, toWallZoneRect } from "./boardGeometry";

interface WallZonesProps {
  onEnter: (wall: Wall) => void;
  onLeave: () => void;
  onSelect: (wall: Wall) => void;
}

export function WallZones({ onEnter, onLeave, onSelect }: WallZonesProps) {
  return (
    <g aria-hidden="true" onPointerLeave={onLeave}>
      {getWallSpots().map((wall) => (
        <rect
          key={`${wall.direction}-${wall.x}-${wall.y}`}
          {...toWallZoneRect(wall)}
          className="cursor-pointer fill-transparent"
          onPointerEnter={() => onEnter(wall)}
          onPointerLeave={onLeave}
          onClick={() => onSelect(wall)}
        />
      ))}
    </g>
  );
}
