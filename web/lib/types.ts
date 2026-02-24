export interface ApiMeta {
  requestId: string;
  cached: boolean;
  ts: string;
  action: string;
  version?: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  meta: ApiMeta;
  error: { code: string; message: string } | null;
}

export interface RankingEntry {
  rank: number;
  mid: string;
  name: string;
  points: number;
  count: number;
  lastDate: string;
}

export interface RankingDivisionsData {
  divisions: string[];
}

export interface RankingTop10Data {
  division: string;
  top10: RankingEntry[];
}

export interface Player {
  id: string;
  mid: string;
  name: string;
  club: string;
  division: string;
  grade: string;
  status: string;
}

export interface PlayerTour {
  tournament: string;
  ym: string;
  type: string;
  division: string;
  result: string;
  points: number;
}

export interface PlayersSearchData {
  q: string;
  count: number;
  players: Player[];
}

export interface PlayerDetailData {
  player: Player | null;
  tours: PlayerTour[];
}

export interface Notice {
  ts: string;
  title: string;
  body: string;
  link: string;
  pinned: boolean;
}

export interface NoticesListData {
  count: number;
  notices: Notice[];
}

export interface TourMetaData {
  years: string[];
  tnamesByYear: Record<string, string[]>;
  divsByYearTname: Record<string, string[]>;
}

export interface TourResult {
  division: string;
  rank: string;
  points: number | string;
  name: string;
  mid: string;
  memo: string;
  date: string;
}

export interface TourResultsData {
  meta: { year: string; tname: string } | null;
  results: TourResult[];
}

export interface ApplyMetaData {
  tours: string[];
  divs: string[];
}

export interface ApplyEntry {
  id: number;
  tour: string;
  div: string;
  name: string;
  myGrade: string;
  partnerName: string;
  partnerGrade: string;
}

export interface ApplyEntriesData {
  total: number;
  limit: number;
  offset: number;
  items: ApplyEntry[];
}

export interface ApplyEntryDetailItem {
  q: string;
  a: string;
}

export interface ApplyEntryData {
  id: number;
  items: ApplyEntryDetailItem[];
}

export interface CountItem {
  key: string;
  count: number;
}

export interface ApplyCountsData {
  tourCounts: CountItem[];
  divCounts: CountItem[];
  matrix: Record<string, Record<string, number>>;
}
