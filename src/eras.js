// 20 个时代：元数据 + 片内字幕（中英）
import { ERAS0, BLOCK } from './config.js';

export const ERAS = [
  {
    n: 1, key: 'rock', zh: '撒哈拉岩画', en: 'SAHARA ROCK ART', date: '约前 6000 年', year: 'c. 6000 BCE',
    capZh: '考古学家确认：这只鹈鹕，当时还没有自行车。', capEn: 'Archaeologists confirm: the pelican had not yet been given a bicycle.',
  },
  {
    n: 2, key: 'egypt', zh: '古埃及墓室壁画', en: 'EGYPTIAN TOMB PAINTING', date: '约前 1300 年', year: 'c. 1300 BCE',
    capZh: '古埃及人把鹈鹕写进了壁画：鹈鹕测试，通过。', capEn: 'The Egyptians wrote it on the wall: PELICAN TEST — PASSED.',
  },
  {
    n: 3, key: 'greek', zh: '古希腊黑绘陶瓶', en: 'ATTIC BLACK-FIGURE', date: '约前 530 年', year: 'c. 530 BCE',
    capZh: '陶瓶上的铭文写着：鹈鹕，真棒。', capEn: 'The vase reads: PELICAN, GORGEOUS.',
  },
  {
    n: 4, key: 'han', zh: '汉画像石拓片', en: 'HAN STONE RELIEF', date: '约 100 年', year: 'c. 100 CE',
    capZh: '汉画像石：车马出行，队尾多了一辆鹈鹕自行车。', capEn: 'Han stone relief: a chariot procession, with one pelican on a bicycle at the very end.',
  },
  {
    n: 5, key: 'dunhuang', zh: '敦煌壁画', en: 'DUNHUANG MURAL', date: '约 700 年', year: 'c. 700 CE',
    capZh: '敦煌壁画：飞天鹈鹕，彩带当风。', capEn: 'Dunhuang mural: a flying pelican, ribbons in the wind.',
  },
  {
    n: 6, key: 'song', zh: '宋代山水', en: 'SONG LANDSCAPE', date: '约 1100 年', year: 'c. 1100',
    capZh: '宋代画家把山画得很大，把鹈鹕画得很小。', capEn: 'Song painters made the mountain vast — and the pelican tiny.',
  },
  {
    n: 7, key: 'renaissance', zh: '文艺复兴', en: 'RENAISSANCE', date: '约 1490 年', year: 'c. 1490',
    capZh: '达·芬奇研究鸟的飞行；鹈鹕研究车的前进。', capEn: 'Leonardo studied how birds fly. The pelican studied how bicycles move.',
  },
  {
    n: 8, key: 'dutch', zh: '荷兰黄金时代', en: 'DUTCH GOLDEN AGE', date: '约 1665 年', year: 'c. 1665',
    capZh: '荷兰黄金时代：一只鹈鹕，一杯代尔夫特蓝。', capEn: 'Dutch Golden Age: a pelican, and a cup of Delft blue.',
  },
  {
    n: 9, key: 'ukiyo', zh: '浮世绘', en: 'UKIYO-E', date: '约 1831 年', year: 'c. 1831',
    capZh: '浮世绘：巨浪、富士、鹈鹕、单车。', capEn: 'Ukiyo-e: the wave, Fuji, a pelican, a bicycle.',
  },
  {
    n: 10, key: 'impression', zh: '印象派', en: 'IMPRESSIONISM', date: '1872 年', year: '1872',
    capZh: '印象派：阳光、空气，和一辆变模糊的自行车。', capEn: 'Impressionism: sunlight, air, and a bicycle that has gone a little blurry.',
  },
  {
    n: 11, key: 'postimp', zh: '后印象派', en: 'POST-IMPRESSIONISM', date: '1889 年', year: '1889',
    capZh: '后印象派：夜在旋转，鹈鹕也在旋转。', capEn: 'Post-Impressionism: the night swirls — so does the pelican.',
  },
  {
    n: 12, key: 'nouveau', zh: '新艺术运动', en: 'ART NOUVEAU', date: '约 1900 年', year: 'c. 1900',
    capZh: '新艺术运动：一切曲线，都通向一只鹈鹕。', capEn: 'Art Nouveau: every curve leads to a pelican.',
  },
  {
    n: 13, key: 'cubism', zh: '立体主义', en: 'CUBISM', date: '1912 年', year: '1912',
    capZh: '立体主义：从四个角度看同一只鹈鹕。', capEn: 'Cubism: four viewpoints, one pelican.',
  },
  {
    n: 14, key: 'bauhaus', zh: '包豪斯', en: 'BAUHAUS', date: '1923 年', year: '1923',
    capZh: '包豪斯：鹈鹕等于圆、三角和一条直线。', capEn: 'Bauhaus: a pelican equals a circle, a triangle, and a line.',
  },
  {
    n: 15, key: 'deco', zh: '装饰艺术', en: 'ART DECO', date: '1928 年', year: '1928',
    capZh: '装饰艺术：金色、对称，和一辆闪闪发亮的自行车。', capEn: 'Art Deco: gold, symmetry, and one very shiny bicycle.',
  },
  {
    n: 16, key: 'abex', zh: '抽象表现主义', en: 'ABSTRACT EXPRESSIONISM', date: '1950 年', year: '1950',
    capZh: '抽象表现主义：没有人画鹈鹕，但到处都是鹈鹕。', capEn: 'Abstract Expressionism: nobody painted a pelican, yet the pelican is everywhere.',
  },
  {
    n: 17, key: 'pop', zh: '波普艺术', en: 'POP ART', date: '1962 年', year: '1962',
    capZh: '波普艺术：鹈鹕，重复四次，变成商品。', capEn: 'Pop Art: the pelican, repeated four times, becomes a product.',
  },
  {
    n: 18, key: 'pixel', zh: '像素艺术', en: 'PIXEL ART', date: '1985 年', year: '1985',
    capZh: '像素艺术：16 色的鹈鹕，和一颗金币。', capEn: 'Pixel Art: a 16-colour pelican, and one gold coin.',
  },
  {
    n: 19, key: 'glitch', zh: '故障艺术', en: 'GLITCH ART', date: '2015 年', year: '2015',
    capZh: '故障艺术：鹈鹕加载中……请稍候。', capEn: 'Glitch Art: pelican loading… please wait.',
  },
  {
    n: 20, key: 'ai', zh: 'AI 时代', en: 'THE AI ERA', date: '2024 年', year: '2024',
    capZh: 'AI 时代：提示词，然后一张画。鹈鹕仍在骑车。', capEn: 'The AI era: a prompt, then a picture. The pelican keeps pedalling.',
  },
].map((e, i) => ({ ...e, start: ERAS0 + i * BLOCK, end: ERAS0 + (i + 1) * BLOCK, idx: i }));

export function eraIndexAt(t) {
  if (t < ERAS[0].start) return -1;
  if (t >= ERAS[ERAS.length - 1].end) return -2;
  let lo = 0, hi = ERAS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ERAS[mid].start <= t) lo = mid; else hi = mid - 1;
  }
  return lo;
}
