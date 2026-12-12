import type { Field, Scenario } from '../core/types'

export const controls: Field[] = [
  {
    "key": "closure",
    "label": "允许往返闭合差",
    "type": "number",
    "unit": "°",
    "min": 0,
    "max": 45,
    "step": 0.1
  },
  {
    "key": "offset",
    "label": "允许基线偏差",
    "type": "number",
    "unit": "°",
    "min": 0,
    "max": 45,
    "step": 0.1
  }
]

export const scenarios: Scenario[] = [
  {
    "name": "课堂巡检",
    "description": "使用宽松门槛校验。",
    "values": {
      "closure": 8,
      "offset": 6
    }
  },
  {
    "name": "讲台示范",
    "description": "闭合或偏差超过 2.5 度需重读。",
    "values": {
      "closure": 2.5,
      "offset": 2.5
    }
  },
  {
    "name": "只看闭合",
    "description": "允许较大偏移，收紧闭合误差。",
    "values": {
      "closure": 1,
      "offset": 12
    }
  }
]
