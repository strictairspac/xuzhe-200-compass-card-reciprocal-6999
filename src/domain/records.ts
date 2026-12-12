import type { Field, Item } from '../core/types'

export const fields: Field[] = [
  {
    "key": "reference",
    "label": "基线标准向",
    "type": "number",
    "unit": "°",
    "min": 0,
    "max": 359.9,
    "step": 0.1
  },
  {
    "key": "out",
    "label": "去向读数",
    "type": "number",
    "unit": "°",
    "min": 0,
    "max": 359.9,
    "step": 0.1
  },
  {
    "key": "back",
    "label": "回向读数",
    "type": "number",
    "unit": "°",
    "min": 0,
    "max": 359.9,
    "step": 0.1
  }
]

export const seedRecords: Item[] = [
  {
    "id": "200-1",
    "name": "北门基线",
    "group": "走廊",
    "note": "去向刚过北线前。",
    "values": {
      "reference": 0,
      "out": 359,
      "back": 181
    }
  },
  {
    "id": "200-2",
    "name": "布告栏线",
    "group": "走廊",
    "note": "偏东一格。",
    "values": {
      "reference": 40,
      "out": 42,
      "back": 225
    }
  },
  {
    "id": "200-3",
    "name": "助教讲桌线",
    "group": "室内",
    "note": "离开金属桌沿再测。",
    "values": {
      "reference": 90,
      "out": 92,
      "back": 271
    }
  },
  {
    "id": "200-4",
    "name": "南窗台线",
    "group": "室内",
    "note": "从窗台顺时针记。",
    "values": {
      "reference": 180,
      "out": 185,
      "back": 1
    }
  },
  {
    "id": "200-5",
    "name": "西梯口线",
    "group": "楼梯",
    "note": "留意书包磁扣。",
    "values": {
      "reference": 270,
      "out": 272,
      "back": 98
    }
  },
  {
    "id": "200-6",
    "name": "北廊短线",
    "group": "楼梯",
    "note": "另一条过零线。",
    "values": {
      "reference": 356,
      "out": 357,
      "back": 178
    }
  }
]
