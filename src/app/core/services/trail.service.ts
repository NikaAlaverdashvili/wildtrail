import { Injectable, computed, signal } from '@angular/core';
import { Trail, TrailFilter } from '../models/trail.model';

/**
 * Mock trail library. No backend - this stands in for what would eventually
 * be a GET /api/trails call. Locations are approximate and for demo purposes;
 * distances/elevation are illustrative, not surveyed data.
 */
const TRAILS: Trail[] = [
  {
    id: 'gergeti-glacier',
    name: { en: 'Gergeti Glacier Trail', ka: 'გერგეტის მყინვარის ბილიკი' },
    description: {
      en: 'Climbs from Stepantsminda past the Gergeti Trinity Church toward the glacier at the foot of Mount Kazbek.',
      ka: 'ბილიკი სტეფანწმინდიდან, გერგეტის სამების ეკლესიის გავლით, მიემართება მყინვარისკენ ყაზბეგის ძირას.',
    },
    region: { en: 'Kazbegi, Mtskheta-Mtianeti', ka: 'ყაზბეგი, მცხეთა-მთიანეთი' },
    difficulty: 'hard',
    distanceKm: 12.4,
    elevationGainM: 900,
    durationHours: 6,
    rating: 4.8,
    reviewCount: 312,
    glyph: '🏔️',
    path: [
      { lat: 42.6567, lng: 44.6425 },
      { lat: 42.6621, lng: 44.6318 },
      { lat: 42.6689, lng: 44.6198 },
      { lat: 42.6742, lng: 44.6103 },
    ],
    markers: [
      { id: 'gg-shelter-1', type: 'shelter', position: { lat: 42.6689, lng: 44.6198 }, name: { en: 'Old meteo station shelter', ka: 'ძველი მეტეოსადგურის თავშესაფარი' } },
      { id: 'gg-water-1', type: 'water', position: { lat: 42.6621, lng: 44.6318 }, name: { en: 'Spring crossing', ka: 'წყაროსთან გადასასვლელი' } },
    ],
  },
  {
    id: 'ushguli-ridge',
    name: { en: 'Ushguli Ridge Walk', ka: 'უშგულის ქედის სავალი' },
    description: {
      en: "A high ridge walk above Europe's highest continuously inhabited settlement, with Shkhara towering to the east.",
      ka: 'მაღალმთიანი სავალი ევროპის ერთ-ერთ ყველაზე მაღალმთიან დასახლებულ თემზე, შორიახლოს შხარას მწვერვალით.',
    },
    region: { en: 'Svaneti', ka: 'სვანეთი' },
    difficulty: 'moderate',
    distanceKm: 8.2,
    elevationGainM: 420,
    durationHours: 3.5,
    rating: 4.9,
    reviewCount: 274,
    glyph: '🗻',
    path: [
      { lat: 42.9996, lng: 43.0031 },
      { lat: 43.0062, lng: 42.9944 },
      { lat: 43.0128, lng: 42.9835 },
    ],
    markers: [
      { id: 'us-camp-1', type: 'camping', position: { lat: 43.0062, lng: 42.9944 }, name: { en: 'Meadow camping spot', ka: 'საბანაკე მდელო' } },
    ],
  },
  {
    id: 'borjomi-kharagauli-loop',
    name: { en: 'Borjomi-Kharagauli Forest Loop', ka: 'ბორჯომ-ხარაგაულის ტყის რგოლი' },
    description: {
      en: "An easy loop through the beech and pine forests of one of the Caucasus's largest national parks.",
      ka: 'მარტივი წრიული ბილიკი კავკასიის ერთ-ერთ უდიდეს ეროვნულ პარკში, წიფლისა და ფიჭვის ტყეებში.',
    },
    region: { en: 'Samtskhe-Javakheti', ka: 'სამცხე-ჯავახეთი' },
    difficulty: 'easy',
    distanceKm: 6.5,
    elevationGainM: 220,
    durationHours: 2.5,
    rating: 4.5,
    reviewCount: 189,
    glyph: '🌲',
    path: [
      { lat: 41.8415, lng: 43.3912 },
      { lat: 41.8467, lng: 43.4021 },
      { lat: 41.8402, lng: 43.4108 },
      { lat: 41.8351, lng: 43.3987 },
    ],
    markers: [
      { id: 'bk-water-1', type: 'water', position: { lat: 41.8467, lng: 43.4021 }, name: { en: 'Forest stream', ka: 'ტყის ნაკადული' } },
      { id: 'bk-shelter-1', type: 'shelter', position: { lat: 41.8402, lng: 43.4108 }, name: { en: 'Ranger hut', ka: 'რეინჯერის სახლი' } },
    ],
  },
  {
    id: 'tusheti-abano-pass',
    name: { en: 'Tusheti: Abano Pass Crossing', ka: 'თუშეთი: აბანოს უღელტეხილის გადასასვლელი' },
    description: {
      en: 'A demanding high-pass crossing on the only road linking Tusheti to the rest of Georgia, on foot rather than by 4x4.',
      ka: 'რთული მაღალმთიანი გადასასვლელი, ერთადერთ გზაზე, რომელიც თუშეთს დანარჩენ საქართველოსთან აკავშირებს — ფეხით.',
    },
    region: { en: 'Kakheti / Tusheti', ka: 'კახეთი / თუშეთი' },
    difficulty: 'expert',
    distanceKm: 22,
    elevationGainM: 1450,
    durationHours: 9,
    rating: 4.7,
    reviewCount: 96,
    glyph: '⛰️',
    path: [
      { lat: 42.3801, lng: 45.3312 },
      { lat: 42.3956, lng: 45.3654 },
      { lat: 42.4102, lng: 45.4021 },
      { lat: 42.3877, lng: 45.6801 },
    ],
    markers: [
      { id: 'ta-shelter-1', type: 'shelter', position: { lat: 42.4102, lng: 45.4021 }, name: { en: 'Pass-top refuge', ka: 'უღელტეხილის თავშესაფარი' } },
    ],
  },
  {
    id: 'martvili-canyon',
    name: { en: 'Martvili Canyon Riverwalk', ka: 'მარტვილის კანიონის სანაპირო ბილიკი' },
    description: {
      en: 'A short, family-friendly walk along the turquoise Abasha river through the Martvili canyon.',
      ka: 'მოკლე, ოჯახური სასეირნო ბილიკი მდინარე აბაშას ფირუზისფერ წყალზე, მარტვილის კანიონში.',
    },
    region: { en: 'Samegrelo', ka: 'სამეგრელო' },
    difficulty: 'easy',
    distanceKm: 3.1,
    elevationGainM: 60,
    durationHours: 1.5,
    rating: 4.6,
    reviewCount: 421,
    glyph: '🏞️',
    path: [
      { lat: 42.4132, lng: 42.3814 },
      { lat: 42.4156, lng: 42.3789 },
      { lat: 42.4179, lng: 42.3745 },
    ],
    markers: [
      { id: 'mc-water-1', type: 'water', position: { lat: 42.4156, lng: 42.3789 }, name: { en: 'Canyon overlook', ka: 'კანიონის სანახავი ადგილი' } },
    ],
  },
  {
    id: 'vashlovani-semidesert',
    name: { en: 'Vashlovani Semi-Desert Trail', ka: 'ვაშლოვანის ნახევრადუდაბნოს ბილიკი' },
    description: {
      en: "Badlands, canyons and dry riverbeds in Georgia's remote semi-desert reserve near the Azerbaijani border.",
      ka: 'ეროზირებული რელიეფი, კანიონები და გამომშრალი კალაპოტები საქართველოს ერთ-ერთ ყველაზე მიუვალ ნახევრადუდაბნო ნაკრძალში.',
    },
    region: { en: 'Kakheti', ka: 'კახეთი' },
    difficulty: 'moderate',
    distanceKm: 14,
    elevationGainM: 300,
    durationHours: 5,
    rating: 4.4,
    reviewCount: 58,
    glyph: '🏜️',
    path: [
      { lat: 41.3012, lng: 46.5123 },
      { lat: 41.2945, lng: 46.5389 },
      { lat: 41.2801, lng: 46.5602 },
    ],
    markers: [],
  },
  {
    id: 'mtirala-rainforest',
    name: { en: 'Mtirala Rainforest Trail', ka: 'მთირალას წვიმიანი ტყის ბილიკი' },
    description: {
      en: "A humid, waterfall-dotted walk through one of Europe's rainiest national parks, just inland from Kobuleti.",
      ka: 'ტენიანი, ჩანჩქერებით მდიდარი ბილიკი ერთ-ერთ ყველაზე წვიმიან ეროვნულ პარკში, ქობულეთის მახლობლად.',
    },
    region: { en: 'Adjara', ka: 'აჭარა' },
    difficulty: 'moderate',
    distanceKm: 9,
    elevationGainM: 500,
    durationHours: 4,
    rating: 4.6,
    reviewCount: 143,
    glyph: '🌿',
    path: [
      { lat: 41.7523, lng: 41.9301 },
      { lat: 41.7602, lng: 41.9245 },
      { lat: 41.7688, lng: 41.9156 },
    ],
    markers: [
      { id: 'mt-water-1', type: 'water', position: { lat: 41.7602, lng: 41.9245 }, name: { en: 'Waterfall pool', ka: 'ჩანჩქერის აუზი' } },
      { id: 'mt-camp-1', type: 'camping', position: { lat: 41.7688, lng: 41.9156 }, name: { en: 'Riverside camping', ka: 'სანაპირო ბანაკი' } },
    ],
  },
];

export const DEFAULT_TRAIL_FILTER: TrailFilter = {
  query: '',
  difficulty: 'all',
  maxDistanceKm: null,
  region: 'all',
};

@Injectable({ providedIn: 'root' })
export class TrailService {
  private readonly _trails = signal<Trail[]>(TRAILS);
  private readonly _filter = signal<TrailFilter>({ ...DEFAULT_TRAIL_FILTER });

  readonly trails = this._trails.asReadonly();
  readonly filter = this._filter.asReadonly();

  readonly regions = computed(() => {
    const set = new Set(this._trails().map((t) => t.region.en));
    return Array.from(set).sort();
  });

  readonly filteredTrails = computed(() => {
    const { query, difficulty, maxDistanceKm, region } = this._filter();
    const q = query.trim().toLowerCase();

    return this._trails().filter((trail) => {
      if (difficulty !== 'all' && trail.difficulty !== difficulty) return false;
      if (maxDistanceKm !== null && trail.distanceKm > maxDistanceKm) return false;
      if (region !== 'all' && trail.region.en !== region) return false;
      if (q) {
        const haystack = `${trail.name.en} ${trail.name.ka} ${trail.region.en} ${trail.region.ka}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  });

  getById(id: string): Trail | undefined {
    return this._trails().find((t) => t.id === id);
  }

  setFilter(patch: Partial<TrailFilter>): void {
    this._filter.update((current) => ({ ...current, ...patch }));
  }

  resetFilter(): void {
    this._filter.set({ ...DEFAULT_TRAIL_FILTER });
  }
}
