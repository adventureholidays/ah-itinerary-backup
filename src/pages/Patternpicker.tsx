import { useState } from "react";

const NAVY = "#0a0f2e";

const PATTERNS = [
  {
    id: 1,
    name: "Royal Diamond",
    category: "Geometric",
    description: "Nested diamonds with inner detail lines",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M30 2 L58 30 L30 58 L2 30 Z' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.15'/%3E%3Cpath d='M30 10 L50 30 L30 50 L10 30 Z' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Cpath d='M30 18 L42 30 L30 42 L18 30 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.07'/%3E%3Ccircle cx='30' cy='30' r='2' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Cline x1='30' y1='2' x2='30' y2='58' stroke='%23ffffff' stroke-width='0.2' stroke-opacity='0.05'/%3E%3Cline x1='2' y1='30' x2='58' y2='30' stroke='%23ffffff' stroke-width='0.2' stroke-opacity='0.05'/%3E%3C/svg%3E")`,
  },
  {
    id: 2,
    name: "Mandala Tile",
    category: "Ornamental",
    description: "Circular mandala motif repeating",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Ccircle cx='40' cy='40' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='40' cy='40' r='22' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='40' cy='40' r='14' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='40' cy='40' r='6' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.12'/%3E%3Cpath d='M40 10 L40 70 M10 40 L70 40 M18.6 18.6 L61.4 61.4 M61.4 18.6 L18.6 61.4' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Cpath d='M40 18 L44 28 L40 32 L36 28 Z M40 62 L44 52 L40 48 L36 52 Z M18 40 L28 44 L32 40 L28 36 Z M62 40 L52 44 L48 40 L52 36 Z' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 3,
    name: "Islamic Star",
    category: "Ornamental",
    description: "8-pointed Islamic geometric star",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='70'%3E%3Cpath d='M35 5 L39 25 L55 15 L45 31 L65 35 L45 39 L55 55 L39 45 L35 65 L31 45 L15 55 L25 39 L5 35 L25 31 L15 15 L31 25 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.13'/%3E%3Cpath d='M35 15 L38 27 L50 20 L43 32 L55 35 L43 38 L50 50 L38 43 L35 55 L32 43 L20 50 L27 38 L15 35 L27 32 L20 20 L32 27 Z' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.08'/%3E%3Ccircle cx='35' cy='35' r='8' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='35' cy='35' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 4,
    name: "Art Nouveau Vine",
    category: "Ornamental",
    description: "Flowing organic curves with leaf motifs",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M0 30 Q15 10 30 30 Q45 50 60 30' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Cpath d='M30 0 Q10 15 30 30 Q50 45 30 60' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Cellipse cx='15' cy='20' rx='6' ry='10' transform='rotate(-30 15 20)' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Cellipse cx='45' cy='40' rx='6' ry='10' transform='rotate(-30 45 40)' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Ccircle cx='30' cy='30' r='4' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='0' cy='0' r='4' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='60' cy='60' r='4' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 5,
    name: "Moroccan Lattice",
    category: "Ornamental",
    description: "Complex interlocking Moroccan geometric",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56'%3E%3Cpath d='M28 4 L36 14 L48 14 L52 28 L48 42 L36 42 L28 52 L20 42 L8 42 L4 28 L8 14 L20 14 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cpath d='M28 12 L34 20 L42 20 L46 28 L42 36 L34 36 L28 44 L22 36 L14 36 L10 28 L14 20 L22 20 Z' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Cpath d='M28 4 L28 12 M52 28 L46 28 M28 52 L28 44 M4 28 L10 28' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Ccircle cx='28' cy='28' r='4' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 6,
    name: "Baroque Damask",
    category: "Ornamental",
    description: "Ornate baroque floral medallion",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cellipse cx='40' cy='40' rx='12' ry='22' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cellipse cx='40' cy='40' rx='22' ry='12' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cellipse cx='40' cy='40' rx='8' ry='18' transform='rotate(45 40 40)' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3Cellipse cx='40' cy='40' rx='8' ry='18' transform='rotate(-45 40 40)' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3Ccircle cx='40' cy='40' r='6' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.12'/%3E%3Ccircle cx='40' cy='40' r='2' fill='%23ffffff' fill-opacity='0.08'/%3E%3Ccircle cx='40' cy='18' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='40' cy='62' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='18' cy='40' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='62' cy='40' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 7,
    name: "Celtic Knot",
    category: "Ornamental",
    description: "Interwoven Celtic-style knotwork",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cpath d='M16 8 Q32 8 32 24 Q32 40 48 40 Q56 40 56 48 Q56 56 48 56 Q32 56 32 40 Q32 24 16 24 Q8 24 8 16 Q8 8 16 8 Z' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Cpath d='M48 8 Q32 8 32 24 Q32 40 16 40 Q8 40 8 48 Q8 56 16 56 Q32 56 32 40 Q32 24 48 24 Q56 24 56 16 Q56 8 48 8 Z' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Ccircle cx='32' cy='32' r='6' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 8,
    name: "Penrose Hex",
    category: "Geometric",
    description: "Quasi-crystalline overlapping hexagons",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72'%3E%3Cpath d='M36 4 L60 20 L60 52 L36 68 L12 52 L12 20 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cpath d='M36 14 L54 26 L54 46 L36 58 L18 46 L18 26 Z' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Cpath d='M36 4 L36 68 M12 20 L60 52 M60 20 L12 52' stroke='%23ffffff' stroke-width='0.25' stroke-opacity='0.07'/%3E%3Cpath d='M36 24 L48 32 L48 46 L36 54 L24 46 L24 32 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Ccircle cx='36' cy='36' r='5' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 9,
    name: "Victorian Trellis",
    category: "Geometric",
    description: "Overlapping circles forming a flower grid",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ccircle cx='0' cy='0' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='60' cy='0' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='0' cy='60' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='60' cy='60' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='30' cy='30' r='30' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='30' cy='30' r='10' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.12'/%3E%3C/svg%3E")`,
  },
  {
    id: 10,
    name: "Stained Glass",
    category: "Geometric",
    description: "Cathedral stained glass window segments",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cpath d='M40 5 L75 25 L75 55 L40 75 L5 55 L5 25 Z' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Cpath d='M40 5 L40 75' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Cpath d='M5 25 L75 55' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Cpath d='M75 25 L5 55' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.09'/%3E%3Ccircle cx='40' cy='40' r='14' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.11'/%3E%3Ccircle cx='40' cy='40' r='7' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Cpath d='M40 26 L47 33 L47 47 L40 54 L33 47 L33 33 Z' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3C/svg%3E")`,
  },
  {
    id: 11,
    name: "Japanese Asanoha",
    category: "Ornamental",
    description: "Traditional Japanese hemp leaf pattern",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='60'%3E%3Cpath d='M26 30 L26 4 M26 30 L48 43 M26 30 L4 43 M26 30 L48 17 M26 30 L4 17 M26 30 L26 56' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cpath d='M26 4 L48 17 L48 43 L26 56 L4 43 L4 17 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cpath d='M26 14 L38 21 L38 39 L26 46 L14 39 L14 21 Z' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3Ccircle cx='26' cy='30' r='4' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.12'/%3E%3C/svg%3E")`,
  },
  {
    id: 12,
    name: "Chain Mail",
    category: "Geometric",
    description: "Interlocked ring armor pattern",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='10' cy='10' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='30' cy='10' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='10' cy='30' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='30' cy='30' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='20' cy='20' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='0' cy='20' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='40' cy='20' r='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3C/svg%3E")`,
  },
  {
    id: 13,
    name: "Taj Mahal Jali",
    category: "Ornamental",
    description: "Ornate Indian jali stone screen",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ccircle cx='30' cy='30' r='20' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='30' cy='30' r='12' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='30' cy='30' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.12'/%3E%3Cpath d='M30 10 L30 50 M10 30 L50 30 M16.4 16.4 L43.6 43.6 M43.6 16.4 L16.4 43.6' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3Cpath d='M30 10 Q40 20 30 30 Q20 20 30 10 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Cpath d='M30 50 Q40 40 30 30 Q20 40 30 50 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Cpath d='M10 30 Q20 40 30 30 Q20 20 10 30 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3Cpath d='M50 30 Q40 40 30 30 Q40 20 50 30 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
  },
  {
    id: 14,
    name: "Versailles Parquet",
    category: "Geometric",
    description: "Palace floor herringbone inlay",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect x='2' y='2' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='26' y='2' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='2' y='14' width='8' height='20' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='14' y='14' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='38' y='14' width='8' height='20' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='14' y='26' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='2' y='38' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Crect x='26' y='38' width='20' height='8' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3C/svg%3E")`,
  },
  {
    id: 15,
    name: "Arabesque Star",
    category: "Ornamental",
    description: "12-pointed arabesque star with fills",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cpath d='M40 8 L43 28 L52 14 L47 33 L64 24 L53 40 L70 40 L53 48 L64 56 L47 47 L52 66 L43 52 L40 72 L37 52 L28 66 L33 47 L16 56 L27 40 L10 40 L27 32 L16 24 L33 33 L28 14 L37 28 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='40' cy='40' r='12' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='40' cy='40' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Cpath d='M40 28 L44 36 L40 40 L36 36 Z M40 52 L44 44 L40 40 L36 44 Z M28 40 L36 44 L40 40 L36 36 Z M52 40 L44 44 L40 40 L44 36 Z' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
  },
  {
    id: 16,
    name: "Filigree Scroll",
    category: "Ornamental",
    description: "Delicate gold filigree scrollwork",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='70'%3E%3Cpath d='M10 35 Q10 10 35 10 Q50 10 50 25 Q50 38 38 38 Q28 38 28 30 Q28 24 35 24 Q40 24 40 30' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Cpath d='M60 35 Q60 60 35 60 Q20 60 20 45 Q20 32 32 32 Q42 32 42 40 Q42 46 35 46 Q30 46 30 40' fill='none' stroke='%23ffffff' stroke-width='0.6' stroke-opacity='0.12'/%3E%3Ccircle cx='35' cy='35' r='4' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='10' cy='35' r='2.5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='60' cy='35' r='2.5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3C/svg%3E")`,
  },
  {
    id: 17,
    name: "Mughal Arch",
    category: "Ornamental",
    description: "Repeating Mughal pointed arch motif",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='70'%3E%3Cpath d='M25 8 Q42 20 42 38 Q42 58 25 65 Q8 58 8 38 Q8 20 25 8 Z' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Cpath d='M25 16 Q36 26 36 40 Q36 54 25 60 Q14 54 14 40 Q14 26 25 16 Z' fill='none' stroke='%23ffffff' stroke-width='0.35' stroke-opacity='0.09'/%3E%3Ccircle cx='25' cy='40' r='8' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='25' cy='40' r='3' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Cpath d='M25 8 L25 16 M8 38 L14 40 M42 38 L36 40' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
  },
  {
    id: 18,
    name: "Byzantine Cross",
    category: "Ornamental",
    description: "Ornate Byzantine mosaic cross grid",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect x='24' y='4' width='16' height='56' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.1'/%3E%3Crect x='4' y='24' width='56' height='16' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.1'/%3E%3Crect x='26' y='6' width='12' height='52' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.07'/%3E%3Crect x='6' y='26' width='52' height='12' fill='none' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.07'/%3E%3Ccircle cx='32' cy='32' r='10' fill='none' stroke='%23ffffff' stroke-width='0.5' stroke-opacity='0.12'/%3E%3Ccircle cx='32' cy='32' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.1'/%3E%3Ccircle cx='4' cy='4' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.08'/%3E%3Ccircle cx='60' cy='4' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.08'/%3E%3Ccircle cx='4' cy='60' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.08'/%3E%3Ccircle cx='60' cy='60' r='5' fill='none' stroke='%23ffffff' stroke-width='0.4' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
  },
  {
    id: 19,
    name: "Constellation",
    category: "Geometric",
    description: "Star map with connecting lines",
    value: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Ccircle cx='20' cy='15' r='1.5' fill='%23ffffff' fill-opacity='0.18'/%3E%3Ccircle cx='55' cy='10' r='1' fill='%23ffffff' fill-opacity='0.14'/%3E%3Ccircle cx='75' cy='30' r='1.5' fill='%23ffffff' fill-opacity='0.18'/%3E%3Ccircle cx='45' cy='45' r='2' fill='%23ffffff' fill-opacity='0.2'/%3E%3Ccircle cx='15' cy='60' r='1' fill='%23ffffff' fill-opacity='0.14'/%3E%3Ccircle cx='65' cy='65' r='1.5' fill='%23ffffff' fill-opacity='0.16'/%3E%3Ccircle cx='30' cy='80' r='1' fill='%23ffffff' fill-opacity='0.14'/%3E%3Ccircle cx='80' cy='75' r='1' fill='%23ffffff' fill-opacity='0.14'/%3E%3Ccircle cx='10' cy='35' r='1' fill='%23ffffff' fill-opacity='0.12'/%3E%3Cpath d='M20 15 L55 10 M55 10 L75 30 M75 30 L45 45 M45 45 L65 65 M65 65 L80 75 M20 15 L10 35 M10 35 L15 60 M15 60 L30 80 M30 80 L65 65 M45 45 L15 60' stroke='%23ffffff' stroke-width='0.3' stroke-opacity='0.08'/%3E%3C/svg%3E")`,
  },
];

const CATEGORIES = ["All", "Geometric", "Ornamental"];

export default function PatternPicker() {
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [copied, setCopied] = useState(false);

  const filtered = activeCategory === "All"
    ? PATTERNS
    : PATTERNS.filter((p) => p.category === activeCategory);

  const selectedPattern = PATTERNS.find((p) => p.id === selected);

  const handleCopy = () => {
    if (!selectedPattern) return;
    navigator.clipboard.writeText(selectedPattern.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ backgroundColor: "#06091a", minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "white", padding: "36px 28px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "8px" }}>
        <p style={{ color: "#f5c842", fontSize: "11px", fontWeight: "700", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "10px" }}>
          Adventure Holidays
        </p>
        <h1 style={{ fontSize: "26px", fontWeight: "800", letterSpacing: "0.03em", marginBottom: "8px", background: "linear-gradient(135deg, #fff 60%, #f5c842)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Background Pattern Picker
        </h1>
        <p style={{ color: "#4b5563", fontSize: "13px" }}>
          All patterns previewed on your exact navy background — click to select, then copy
        </p>
      </div>

      <div style={{ width: "60px", height: "1px", background: "#f5c84260", margin: "20px auto 28px" }} />

      {/* Category Filter */}
      <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginBottom: "28px" }}>
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)} style={{
            padding: "7px 20px", borderRadius: "999px",
            border: activeCategory === cat ? "1px solid #f5c842" : "1px solid #ffffff18",
            background: activeCategory === cat ? "#f5c84218" : "transparent",
            color: activeCategory === cat ? "#f5c842" : "#6b7280",
            fontSize: "12px", fontWeight: "600", cursor: "pointer", letterSpacing: "0.05em",
          }}>{cat}</button>
        ))}
      </div>

      {/* Pattern Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(148px, 1fr))", gap: "14px", maxWidth: "980px", margin: "0 auto 36px" }}>
        {filtered.map((pattern) => {
          const isSelected = selected === pattern.id;
          return (
            <div key={pattern.id} onClick={() => setSelected(pattern.id)} style={{
              borderRadius: "14px", overflow: "hidden", cursor: "pointer",
              border: isSelected ? "2px solid #f5c842" : "2px solid #ffffff0f",
              transition: "all 0.2s ease",
              transform: isSelected ? "scale(1.04)" : "scale(1)",
              boxShadow: isSelected ? "0 0 28px #f5c84235, 0 4px 20px #00000060" : "0 2px 12px #00000040",
            }}>
              {/* Preview */}
              <div style={{ height: "110px", backgroundColor: NAVY, backgroundImage: pattern.value, backgroundRepeat: "repeat", position: "relative" }}>
                {isSelected && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #f5c84208, transparent 60%)" }} />}
                <span style={{ position: "absolute", top: "8px", left: "8px", background: "#00000060", backdropFilter: "blur(6px)", borderRadius: "6px", padding: "2px 7px", fontSize: "10px", fontWeight: "700", color: "#ffffff70", border: "1px solid #ffffff10" }}>
                  {String(pattern.id).padStart(2, "0")}
                </span>
                {isSelected && (
                  <span style={{ position: "absolute", top: "8px", right: "8px", background: "#f5c842", borderRadius: "50%", width: "22px", height: "22px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#000", fontWeight: "800", boxShadow: "0 2px 8px #f5c84260" }}>✓</span>
                )}
              </div>
              {/* Label */}
              <div style={{ padding: "10px 12px", background: "#0b1028" }}>
                <p style={{ fontSize: "11px", fontWeight: "700", marginBottom: "3px", color: isSelected ? "#f5c842" : "#d1d5db" }}>{pattern.name}</p>
                <p style={{ fontSize: "10px", color: "#4b5563", lineHeight: "1.3" }}>{pattern.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Panel */}
      {selectedPattern ? (
        <div style={{ maxWidth: "980px", margin: "0 auto", background: "linear-gradient(135deg, #0d1530, #0a1020)", border: "1px solid #f5c84230", borderRadius: "18px", padding: "24px 28px", display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap", boxShadow: "0 8px 40px #00000060" }}>
          <div style={{ width: "130px", height: "90px", borderRadius: "12px", backgroundColor: NAVY, backgroundImage: selectedPattern.value, backgroundRepeat: "repeat", flexShrink: 0, border: "1px solid #f5c84230", boxShadow: "0 4px 20px #00000050" }} />
          <div style={{ flex: 1, minWidth: "200px" }}>
            <p style={{ fontWeight: "800", fontSize: "18px", marginBottom: "4px", color: "#f5c842" }}>{selectedPattern.name}</p>
            <p style={{ color: "#6b7280", fontSize: "12px", marginBottom: "10px" }}>{selectedPattern.description}</p>
            <p style={{ color: "#374151", fontSize: "11px" }}>
              Replace your <code style={{ background: "#ffffff0a", padding: "1px 6px", borderRadius: "4px", color: "#818cf8", fontSize: "11px" }}>DIAMOND</code> constant value with the copied string
            </p>
          </div>
          <button onClick={handleCopy} style={{ padding: "14px 28px", borderRadius: "12px", border: "none", background: copied ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #f5c842, #e5b030)", color: copied ? "#fff" : "#000", fontWeight: "800", fontSize: "13px", cursor: "pointer", transition: "all 0.2s", flexShrink: 0, letterSpacing: "0.03em", boxShadow: copied ? "0 4px 20px #10b98140" : "0 4px 20px #f5c84240" }}>
            {copied ? "✓ Copied!" : "Copy CSS Value"}
          </button>
        </div>
      ) : (
        <p style={{ textAlign: "center", color: "#1f2937", fontSize: "13px" }}>↑ Click any pattern above to select and copy it</p>
      )}
    </div>
  );
}