export type DrinkDetail = {
  family: string;
  subtitle: string;
  processing: string;
  character: string;
  aroma: string[];
  body: string;
  finish: string;
  preparation: string;
  storage: string;
  pairing: string;
  tip: string;
  caffeineLevel: 'none' | 'low' | 'moderate' | 'high';
  source: { title: string; url: string };
};
