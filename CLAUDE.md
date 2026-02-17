# CLAUDE.md — Pokémon Encyclopedia Web App

## 프로젝트 개요

모든 세대의 포켓몬스터 정보를 열람할 수 있는 풀스택 웹 애플리케이션을 개발한다.
FIFA Ultimate Team 선수 카드 스타일의 6각형 능력치 그래프, 진화 체인, 상성 분석, 추천 스킬 등을 포함하는 포켓몬 도감(Pokédex) 앱이다.

---

## 기술 스택

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts (RadarChart for hexagonal stats) |
| Data Source | PokéAPI (https://pokeapi.co/api/v2/) — 무료, 인증 불필요 |
| State Management | React Context 또는 Zustand (경량) |
| Search/Filter | Client-side filtering + debounced search |

---

## 이미지 소스 (반드시 준수)

포켓몬 이미지를 앱에 내장하기 위해 아래 소스를 사용한다.

### Primary — PokéAPI Sprites (내장됨)

```
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/{id}.svg
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/{id}.png
```

### Secondary — High-Quality Artwork

```
https://assets.pokemon.com/assets/cms2/img/pokedex/full/{id_padded}.png
```

`{id_padded}` = 3자리 zero-padding (예: 001, 025, 150)

### 이미지 로딩 전략

1. 빌드 타임에 이미지 URL 목록을 JSON으로 생성하여 `/public/data/pokemon-images.json`에 저장
2. `next/image`의 `remotePatterns`에 위 도메인 등록
3. Lazy loading + blur placeholder 적용 (목록 페이지 성능 최적화)
4. 이미지 로드 실패 시 fallback SVG 실루엣 표시

---

## 데이터 수집 및 구조

### 1단계: PokéAPI에서 기본 데이터 수집

빌드 스크립트(`scripts/fetch-pokemon-data.ts`)를 만들어 모든 포켓몬 데이터를 JSON으로 미리 수집한다.

```bash
npx ts-node scripts/fetch-pokemon-data.ts
```

#### 수집 대상 API 엔드포인트

```
GET https://pokeapi.co/api/v2/pokemon/{id or name}          # 기본 정보 + 스탯
GET https://pokeapi.co/api/v2/pokemon-species/{id}           # 설명, 세대, 진화 체인 ID
GET https://pokeapi.co/api/v2/evolution-chain/{id}           # 진화 체인 전체
GET https://pokeapi.co/api/v2/type/{id}                      # 타입 상성 (damage_relations)
GET https://pokeapi.co/api/v2/ability/{id}                   # 능력 상세 설명
GET https://pokeapi.co/api/v2/move/{id}                      # 기술 상세
```

#### Rate Limiting 주의

- PokéAPI는 rate limit이 있으므로 병렬 요청을 5개 이하로 제한
- `p-limit` 또는 `p-queue` 라이브러리 사용
- 전체 데이터를 한 번 fetch 후 `/public/data/` 디렉토리에 JSON 캐시

### 2단계: 보강 데이터 (수동 + 크롤링)

PokéAPI에 없는 에피소드 등장 정보, 전략적 활용법 등은 별도 JSON 파일로 관리한다.

```
/public/data/
├── pokemon-base.json          # PokéAPI 기본 데이터 (전체)
├── pokemon-species.json       # 종 정보 + 설명
├── evolution-chains.json      # 진화 체인
├── type-matchups.json         # 타입 상성 매트릭스
├── pokemon-extended.json      # 보강 데이터 (에피소드, 전략 등)
├── pokemon-names-ko.json      # 한국어 이름 매핑
└── pokemon-images.json        # 이미지 URL 매핑
```

#### 한국어 이름 매핑

PokéAPI의 `pokemon-species/{id}` 에서 `names` 배열 중 `language.name === "ko"` 항목 추출.

```typescript
interface PokemonName {
  id: number;
  name_en: string;    // "Pikachu"
  name_ko: string;    // "피카츄"
}
```

---

## 핵심 데이터 모델

```typescript
interface Pokemon {
  id: number;
  name_en: string;
  name_ko: string;
  types: PokemonType[];
  stats: PokemonStats;
  overall: number;              // 스탯 합계 (Base Stat Total)
  abilities: Ability[];
  moves: Move[];                // 학습 가능 기술 목록
  evolution_chain: EvolutionNode[];
  matchups: TypeMatchup;
  description: string;          // 영어 설명
  episodes: EpisodeAppearance[];
  strategic_usage: string;      // 전략적 활용법 (영어)
  generation: number;
  height: number;               // dm 단위
  weight: number;               // hg 단위
  sprites: SpriteSet;
}

interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  special_attack: number;
  special_defense: number;
  speed: number;
}

interface EvolutionNode {
  id: number;
  name_en: string;
  name_ko: string;
  sprite_url: string;
  evolution_trigger: string;    // "level-up", "trade", "use-item" 등
  evolution_detail: string;     // "Level 16", "Thunder Stone" 등
  children: EvolutionNode[];
}

interface TypeMatchup {
  strong_against: CounterPokemon[];   // 잘 상대할 수 있는 포켓몬
  weak_against: CounterPokemon[];     // 피해야 하는 포켓몬
}

interface CounterPokemon {
  id: number;
  name_en: string;
  name_ko: string;
  sprite_url: string;
  reason: string;                     // 왜 유리/불리한지 (영어)
  recommended_moves: RecommendedMove[];
}

interface RecommendedMove {
  name: string;
  type: string;
  power: number;
  accuracy: number;
  description: string;
}

interface EpisodeAppearance {
  series: string;        // "Pokemon Indigo League", "Pokemon XY" 등
  episode: string;       // "EP001 - Pokemon, I Choose You!"
  role: string;          // 해당 에피소드에서의 역할/활용 (영어)
}

interface Ability {
  name: string;
  is_hidden: boolean;
  description: string;   // 영어 설명
}
```

---

## UI/UX 설계

### 페이지 구조

```
/                           -> 메인 포켓몬 목록 (그리드 카드 뷰)
/pokemon/[id]               -> 포켓몬 상세 페이지
```

### 메인 목록 페이지 (`/`)

1. 상단 검색바: 이름(영어/한국어) 검색, 디바운스 300ms
2. 필터 사이드바 또는 상단 필터:
   - 세대 필터 (Gen 1~9)
   - 타입 필터 (18개 타입, 멀티셀렉트)
   - 정렬 (번호순, 이름순, Overall 높은순)
3. 포켓몬 카드 그리드:
   - 카드 내용: Official Artwork, #025 Pikachu / 피카츄, 타입 뱃지, Overall 수치
   - 카드 hover 시 약간의 scale-up + shadow 효과
   - Infinite scroll 또는 pagination (한 페이지 48개)

### 상세 페이지 (`/pokemon/[id]`)

#### Section 1: Hero Header

- 대형 Official Artwork (왼쪽)
- 이름: #025 Pikachu / 피카츄
- 타입 뱃지 (색상 코딩)
- 기본 정보: Height, Weight, Generation, Base Experience

#### Section 2: Stats — 6각형 레이더 차트 (핵심 기능)

FIFA 스타일 능력치 카드 구현:

```tsx
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const statData = [
  { stat: 'HP', value: pokemon.stats.hp, fullMark: 255 },
  { stat: 'ATK', value: pokemon.stats.attack, fullMark: 255 },
  { stat: 'DEF', value: pokemon.stats.defense, fullMark: 255 },
  { stat: 'SP.ATK', value: pokemon.stats.special_attack, fullMark: 255 },
  { stat: 'SP.DEF', value: pokemon.stats.special_defense, fullMark: 255 },
  { stat: 'SPD', value: pokemon.stats.speed, fullMark: 255 },
];
```

- 6각형 RadarChart: 각 꼭짓점에 스탯명, 수치 표시
- Overall Bar: 전체 Base Stat Total을 막대 그래프로 표시 (최대 780 기준)
- 색상: 타입 색상과 연동 (예: Fire -> 주황/빨강 계열)
- 수치 라벨: 각 스탯의 숫자 값을 그래프 외곽에 표시

#### Section 3: Abilities and Description

- 특성(Abilities) 목록: 일반 특성 + 숨겨진 특성(Hidden) 표시
- 각 특성의 효과 설명 (영어)
- Pokedex 설명 텍스트 (가장 최신 게임 버전 기준)

#### Section 4: Evolution Chain (핵심 기능)

시각적 진화 트리:

```
[Charmander] -> Lv.16 -> [Charmeleon] -> Lv.36 -> [Charizard]
   이미지         화살표       이미지         화살표      이미지
```

- 각 단계의 포켓몬 이미지 + 이름(영어/한국어) 표시
- 진화 조건 표시 (레벨, 아이템, 통신교환 등)
- 분기 진화 지원 (예: Eevee -> 8가지 진화) — 트리 형태로 표시
- 각 진화형 클릭 시 해당 포켓몬 상세 페이지로 이동

#### Section 5: Type Matchups and Counters (핵심 기능)

상성 분석 섹션:

**Strong Against (잘 상대할 수 있는 포켓몬)**

- 해당 포켓몬 타입의 `double_damage_to` 타입을 가진 인기 포켓몬 3~5마리 추천
- 각 상대에 대한 추천 공격 기술 + 이유

**Weak Against (피해야 하는 포켓몬)**

- 해당 포켓몬 타입의 `double_damage_from` 타입을 가진 인기 포켓몬 3~5마리 경고
- 해당 상대가 사용할 위험한 기술 + 대처법

각 카운터 포켓몬 카드에는:

- 포켓몬 이미지, 이름(영어/한국어)
- 유리/불리 이유 (영어)
- 추천/위험 기술 목록

#### Section 6: Episode Appearances

- 등장 에피소드 테이블
- 시리즈별 그룹핑
- 각 에피소드에서의 역할/활용 설명 (영어)
- 주요 배틀 장면이 있는 에피소드 하이라이트

#### Section 7: Moveset Table

- 학습 가능한 기술 목록
- 컬럼: Move Name, Type, Category (Physical/Special/Status), Power, Accuracy, PP
- 레벨업/TM/교배 등 학습 방법 필터
- 타입 색상 코딩

---

## 언어 규칙 (엄격 준수)

| 항목 | 언어 |
|------|------|
| 포켓몬 이름 | 영어 + 한국어 병기 (예: Pikachu / 피카츄) |
| UI 라벨 / 네비게이션 | 영어 |
| 능력 설명 | 영어 |
| 에피소드 설명 | 영어 |
| 상성 분석 설명 | 영어 |
| 전략적 활용법 | 영어 |
| Pokedex 설명 | 영어 |

한국어 이름 소스: PokéAPI `pokemon-species/{id}` 에서 `names[language=ko]`

---

## 프로젝트 구조

```
pokemon-encyclopedia/
├── CLAUDE.md
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── scripts/
│   ├── fetch-pokemon-data.ts          # PokéAPI 데이터 수집 스크립트
│   ├── fetch-images.ts                # 이미지 URL 검증 및 매핑
│   ├── generate-matchups.ts           # 상성 분석 데이터 생성
│   └── generate-extended-data.ts      # 에피소드/전략 보강 데이터
├── public/
│   └── data/
│       ├── pokemon-base.json
│       ├── pokemon-species.json
│       ├── evolution-chains.json
│       ├── type-matchups.json
│       ├── pokemon-extended.json
│       └── pokemon-names-ko.json
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                   # 메인 목록 페이지
│   │   ├── globals.css
│   │   └── pokemon/
│   │       └── [id]/
│   │           └── page.tsx           # 상세 페이지
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── SearchBar.tsx
│   │   ├── pokemon/
│   │   │   ├── PokemonCard.tsx        # 목록 카드
│   │   │   ├── PokemonGrid.tsx        # 카드 그리드
│   │   │   ├── StatsRadarChart.tsx    # 6각형 레이더 차트
│   │   │   ├── OverallBar.tsx         # Overall 능력치 바
│   │   │   ├── EvolutionChain.tsx     # 진화 체인 시각화
│   │   │   ├── TypeBadge.tsx          # 타입 뱃지
│   │   │   ├── TypeMatchups.tsx       # 상성 분석
│   │   │   ├── CounterCard.tsx        # 상성 포켓몬 카드
│   │   │   ├── AbilityList.tsx        # 특성 목록
│   │   │   ├── MovesetTable.tsx       # 기술 목록 테이블
│   │   │   └── EpisodeList.tsx        # 에피소드 등장 목록
│   │   ├── filters/
│   │   │   ├── GenerationFilter.tsx
│   │   │   ├── TypeFilter.tsx
│   │   │   └── SortSelector.tsx
│   │   └── ui/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorBoundary.tsx
│   │       └── Pagination.tsx
│   ├── hooks/
│   │   ├── usePokemonList.ts
│   │   ├── usePokemonDetail.ts
│   │   └── useDebounce.ts
│   ├── lib/
│   │   ├── api.ts                     # PokéAPI 클라이언트
│   │   ├── constants.ts               # 타입 색상, 스탯 최대값 등
│   │   └── utils.ts                   # 유틸리티 함수
│   └── types/
│       └── pokemon.ts                 # TypeScript 인터페이스 정의
└── tests/
    ├── components/
    └── lib/
```

---

## 디자인 시스템

### 타입별 색상 팔레트

```typescript
export const TYPE_COLORS: Record<string, string> = {
  normal:   '#A8A77A',
  fire:     '#EE8130',
  water:    '#6390F0',
  electric: '#F7D02C',
  grass:    '#7AC74C',
  ice:      '#96D9D6',
  fighting: '#C22E28',
  poison:   '#A33EA1',
  ground:   '#E2BF65',
  flying:   '#A98FF3',
  psychic:  '#F95587',
  bug:      '#A6B91A',
  rock:     '#B6A136',
  ghost:    '#735797',
  dragon:   '#6F35FC',
  dark:     '#705746',
  steel:    '#B7B7CE',
  fairy:    '#D685AD',
};
```

### 공통 스타일 가이드

- 배경: Dark theme (bg-gray-900) — 포켓몬 이미지가 잘 보이도록
- 카드: bg-gray-800 with rounded-xl, subtle border
- 폰트: Inter (본문) + Montserrat (제목/수치)
- 레이더 차트 색상: 해당 포켓몬 타입의 메인 색상 사용
- 반응형: Mobile-first, breakpoints sm(640) md(768) lg(1024) xl(1280)

---

## 성능 최적화

1. Static Generation (SSG): generateStaticParams()로 모든 포켓몬 상세 페이지 정적 생성
2. Image Optimization: next/image + WebP 자동 변환 + lazy loading
3. Data Splitting: 목록 페이지는 경량 데이터만 로드, 상세 데이터는 상세 페이지에서 로드
4. Code Splitting: 차트 라이브러리 dynamic import
5. Search: 클라이언트 사이드 Fuse.js 또는 단순 필터링 (한국어 이름 포함 검색)

---

## 구현 순서 (Step-by-Step)

### Phase 1: 기반 세팅 (Day 1)

```bash
npx create-next-app@latest pokemon-encyclopedia --typescript --tailwind --app --src-dir
cd pokemon-encyclopedia
npm install recharts lucide-react
```

- 프로젝트 초기화
- 타입 정의 (src/types/pokemon.ts)
- 상수 정의 (src/lib/constants.ts)
- 기본 레이아웃 (layout.tsx, Header, Footer)

### Phase 2: 데이터 수집 (Day 1~2)

- scripts/fetch-pokemon-data.ts 작성 및 실행
- PokéAPI에서 전체 포켓몬 데이터 수집
- JSON 파일 생성 및 /public/data/에 저장
- 이미지 URL 검증

### Phase 3: 목록 페이지 (Day 2~3)

- PokemonCard 컴포넌트
- PokemonGrid with 검색/필터
- Pagination 또는 Infinite Scroll
- 검색 기능 (영어/한국어)

### Phase 4: 상세 페이지 — 기본 (Day 3~4)

- Hero 헤더 섹션
- StatsRadarChart — 6각형 레이더 차트
- OverallBar — 전체 능력치 바 차트
- AbilityList — 특성 목록

### Phase 5: 상세 페이지 — 진화 및 상성 (Day 4~5)

- EvolutionChain — 시각적 진화 트리
- TypeMatchups — 상성 분석 + 추천 기술
- CounterCard — 상대 포켓몬 카드

### Phase 6: 상세 페이지 — 보강 (Day 5~6)

- EpisodeList — 에피소드 등장 목록
- MovesetTable — 기술 목록
- Strategic Usage 텍스트

### Phase 7: 폴리싱 (Day 6~7)

- 반응형 디자인 점검
- 로딩/에러 상태 처리
- SEO 메타데이터
- 성능 최적화
- 최종 테스트

---

## 주요 참고 소스

| 소스 | 용도 | URL |
|------|------|-----|
| PokéAPI | 기본 데이터 (스탯, 타입, 진화, 기술) | https://pokeapi.co/ |
| Bulbapedia | 에피소드 등장, 전략, 상세 설명 보강 | https://bulbapedia.bulbagarden.net/ |
| Serebii.net | 기술/능력 상세, 게임별 데이터 | https://www.serebii.net/ |
| Pokemon Database | 타입 상성 차트, 능력치 비교 | https://pokemondb.net/ |
| Smogon | 경쟁 전략, 추천 기술셋, 카운터 분석 | https://www.smogon.com/ |
| 나무위키 | 한국어 맥락의 보강 정보 | https://namu.wiki/ |
| Wikipedia | 에피소드 목록, 시리즈 정보 | https://en.wikipedia.org/ |

---

## 주의사항

1. API Rate Limit: PokéAPI 요청 시 반드시 지연(delay) 삽입. 한 번 수집 후 JSON 캐시 사용
2. 이미지 저작권: 공식 스프라이트(PokéAPI GitHub) 사용 — 비상업적 프로젝트 기준
3. 데이터 정확성: PokéAPI 데이터를 primary source로, Bulbapedia/Smogon을 보강용으로 사용
4. 한국어 이름 누락: 일부 최신 세대 포켓몬은 한국어 이름이 PokéAPI에 없을 수 있음. 나무위키에서 보강
5. 진화 분기: Eevee, Tyrogue 등 분기 진화는 트리 구조로 반드시 대응
6. 메가진화/기가맥스: 별도 form으로 처리 (PokéAPI의 pokemon-form 엔드포인트)

---

## 테스트 체크리스트

- [ ] 모든 세대(Gen 1~9) 포켓몬이 목록에 표시되는가
- [ ] 한국어/영어 이름 검색이 정상 작동하는가
- [ ] 6각형 레이더 차트가 올바른 수치로 렌더링되는가
- [ ] Overall 바 차트가 정확한가
- [ ] 진화 체인이 올바른 순서와 조건으로 표시되는가
- [ ] 분기 진화(Eevee 등)가 트리 형태로 표시되는가
- [ ] 타입 상성 추천이 논리적으로 맞는가
- [ ] 추천 기술이 해당 포켓몬이 실제로 배울 수 있는 기술인가
- [ ] 이미지 로드 실패 시 fallback이 표시되는가
- [ ] 모바일에서 레이아웃이 깨지지 않는가
- [ ] 다크 테마에서 모든 텍스트가 가독성이 좋은가
