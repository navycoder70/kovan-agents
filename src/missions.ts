export type Lang = "tr" | "en";
export const ports = [
  "Mercan",
  "Fener",
  "Çınar",
  "Poyraz",
  "Sedef",
  "Bulut",
  "Liman",
  "Kuzey",
  "Güneş",
];
export const points = [
  [90, 218],
  [238, 96],
  [226, 328],
  [385, 204],
  [398, 392],
  [540, 92],
  [562, 300],
  [704, 189],
  [706, 386],
];
// endpoints, nautical miles, toll (credits), exposure to waves
export const lanes = [
  [0, 1, 8, 6, 2],
  [0, 2, 7, 0, 1],
  [1, 2, 10, 0, 1],
  [1, 3, 7, 4, 1],
  [2, 3, 6, 5, 2],
  [2, 4, 7, 0, 1],
  [3, 4, 9, 0, 1],
  [1, 5, 12, 24, 3],
  [3, 5, 8, 0, 2],
  [3, 6, 8, 12, 2],
  [4, 6, 8, 3, 1],
  [5, 6, 10, 0, 1],
  [5, 7, 7, 6, 2],
  [6, 7, 7, 9, 1],
  [6, 8, 6, 0, 1],
  [7, 8, 9, 2, 2],
  [4, 8, 12, 20, 3],
];
export const ships = [
  {
    name: "Mavi",
    capacity: 360,
    knots: 34,
    fee: 42,
    rate: 3.8,
    co2: 3.1,
    gear: ["dry", "fragile"],
  },
  {
    name: "Ada",
    capacity: 720,
    knots: 21,
    fee: 28,
    rate: 2.6,
    co2: 0.5,
    gear: ["dry", "cold", "fragile"],
  },
  {
    name: "Atlas",
    capacity: 2000,
    knots: 18,
    fee: 62,
    rate: 2.1,
    co2: 2.3,
    gear: ["dry", "cold", "heavy"],
  },
  {
    name: "Rüzgâr",
    capacity: 1450,
    knots: 27,
    fee: 86,
    rate: 3.2,
    co2: 1.7,
    gear: ["dry", "cold", "heavy", "fragile"],
  },
  {
    name: "Yelken",
    capacity: 550,
    knots: 14,
    fee: 18,
    rate: 1.1,
    co2: 0.15,
    gear: ["dry", "fragile"],
  },
];
export const categories = [
  ["Festival", "Festival"],
  ["Soğuk zincir", "Cold chain"],
  ["Atölye", "Workshop"],
  ["Bilim", "Science"],
  ["Kültür", "Culture"],
  ["Spor", "Sports"],
  ["Okul", "School"],
  ["Doğa", "Nature"],
  ["Altyapı", "Infrastructure"],
  ["Ada pazarı", "Island market"],
];
export const equipment: Record<string, string[]> = {
  dry: ["Kuru yük", "Dry cargo"],
  cold: ["Soğutma", "Refrigeration"],
  heavy: ["Vinç", "Crane"],
  fragile: ["Darbe koruması", "Shock protection"],
};
// Cargo manifests. Route digits mean origin, optional stop, destination.
const manifest = `Festival ışıkları|Festival lights|07|280|fragile
Sahne platformu|Stage platform|28|1340|heavy
Açılış pastası|Opening cake|56|105|cold
Kıyı konseri için amfiler|Amplifiers for the beach concert|135|410|fragile
Gökyüzü fenerleri|Sky lanterns|46|95|dry
Dans ekibinin kostümleri|Dance troupe costumes|87|135|dry
Renkli geçit arabası|Parade float|30|970|heavy
Akşam yemeği masaları|Banquet tables|248|600|dry
Bando çalgıları|Marching band instruments|75|320|fragile
Kukla tiyatrosu dekoru|Puppet theater scenery|601|230|dry
Dondurma külahları ve sorbe|Cones and sorbet|05|250|cold
Sabah sağılan süt|Morning milk|38|580|cold
Mandıranın beyaz peyniri|Dairy farm feta|623|950|cold
Balıkçı kooperatifi kasaları|Fishing cooperative crates|14|1250|cold
Yaban mersini hasadı|Blueberry harvest|83|190|cold
Yoğurt dağıtımı|Yogurt deliveries|210|460|cold
Limonata şişeleri|Lemonade bottles|54|800|cold
Dağ çileği reçeli için meyve|Wild strawberries for jam|72|350|cold
Orkide soğanları|Orchid bulbs|268|120|cold
Kutlama çikolataları|Celebration chocolates|47|615|cold
Seramik fırını|Ceramics kiln|81|1420|heavy
Tekne ustasının ahşapları|Shipwright timber|25|1100|heavy
Dokuma tezgâhı|Weaving loom|31|830|heavy
El yapımı ayna|Handmade mirror|512|75|fragile
Kıyı atölyesine kil|Clay for the harbor workshop|06|590|dry
Taş ustasının mermeri|Sculptor marble|74|1700|heavy
Tamir için yelken bezi|Sailcloth for repairs|482|275|dry
Takı atölyesi için boncuklar|Jewelry workshop beads|63|65|dry
Matbaa presi|Printing press|57|1300|heavy
Mozaik parçaları|Mosaic pieces|42|470|fragile
Rasathane merceği|Observatory lens|15|180|fragile
Deniz tabanı haritalayıcısı|Seabed mapper|036|760|fragile
Güneş gözlem filtresi|Solar observation filter|78|90|fragile
Gelgit ölçüm istasyonu|Tide station|24|1050|heavy
İklim arşivi diskleri|Climate archive drives|40|160|fragile
Rüzgâr tüneli parçaları|Wind tunnel parts|68|1280|heavy
Jeoloji sergisi kayaları|Geology exhibit rocks|82|1650|heavy
Denizaltı robotu|Underwater robot|53|540|fragile
Meteoroloji balonları|Weather balloons|126|210|dry
Yıldız haritası projektörü|Star chart projector|70|300|fragile
Gezici kütüphane|Traveling library|02|485|dry
Müze vitrinleri|Museum showcases|36|820|fragile
Ada sinemasının perdesi|Island cinema screen|51|170|dry
Tarihi çini koleksiyonu|Historic tiles|76|370|fragile
Piyano resitali|Piano recital|41|650|fragile
Ahşap heykel sergisi|Wood sculpture exhibition|627|1060|heavy
Açık hava sergisi panoları|Open-air exhibit panels|18|710|dry
Sahafların nadir kitapları|Rare book collection|80|205|fragile
Film arşivi makaraları|Film archive reels|32|340|cold
Şiir gecesi ses sistemi|Poetry night audio|257|430|fragile
Regatta şamandıraları|Regatta buoys|58|360|dry
Maraton su istasyonları|Marathon water stations|037|1180|heavy
Sörf okulu tahtaları|Surf school boards|62|415|fragile
Ada kupası madalyaları|Island cup medals|20|55|dry
Kano takımının kürekleri|Canoe team paddles|174|155|dry
Tırmanış duvarı|Climbing wall|48|1380|heavy
Stadyum skorbordu|Stadium scoreboard|71|720|fragile
Triatlon bisikletleri|Triathlon bicycles|86|570|fragile
Plaj voleybolu fileleri|Beach volleyball nets|13|105|dry
Yarış sonrası meyve|Post-race fruit|35|470|cold
Robotik sınıfı setleri|Robotics class kits|08|245|fragile
Köy okulunun sıraları|Village school desks|251|960|heavy
Yeni dönem kitapları|New term textbooks|67|610|dry
Okul bahçesine fidan|School garden saplings|43|195|dry
Burs sınavı evrakı|Scholarship exam papers|10|45|dry
Bilgisayar laboratuvarı|Computer lab|84|620|fragile
Akıllı tahta dağıtımı|Smart board delivery|536|535|fragile
Müzik sınıfı davulları|Music class drums|21|250|fragile
Öğrenci yurdu erzağı|Dormitory groceries|73|1230|cold
Yaz kampı çadırları|Summer camp tents|402|510|dry
Kıyı temizliği torbaları|Coast cleanup bags|50|145|dry
Geri dönüşüm balyaları|Recycling bales|64|1820|heavy
Kuş gözlem dürbünleri|Birdwatching binoculars|17|90|fragile
Fidanlık toprak çuvalları|Nursery soil bags|23|1540|heavy
Yağmur suyu tankı|Rainwater tank|85|1090|heavy
Mercan sergisi akvaryumu|Reef exhibit aquarium|34|930|fragile
Yeniden kullanım kapları|Reusable containers|752|540|dry
Tohum arşivi|Seed archive|01|110|cold
Gölgelik tente ruloları|Shade canopy rolls|45|465|dry
Doğa parkı yürüyüş tabelaları|Park trail signs|681|370|dry
İskele bağlantı plakaları|Pier joint plates|27|1400|heavy
Güneş paneli sevkiyatı|Solar panels|60|940|fragile
Bisiklet yolu taşları|Bike lane paving stones|16|1950|heavy
Sokak lambası camları|Streetlight glass|52|315|fragile
Saat kulesinin mekanizması|Clock tower mechanism|37|530|fragile
Liman turnikeleri|Harbor turnstiles|80|1240|heavy
Fiber kablo makaraları|Fiber cable reels|04|870|heavy
Seyir terası bankları|Lookout benches|735|640|dry
Yüzer iskele modülleri|Floating dock modules|46|1810|heavy
Tramvay koltukları|Tram seats|163|770|dry
Pazar sabahı ekmekleri|Fresh market bread|03|235|dry
Zeytinyağı testileri|Olive oil jars|85|660|fragile
Kurutulmuş incir|Dried figs|64|490|dry
Manavın yeşillikleri|Fresh greens|12|320|cold
Bal kavanozları|Honey jars|54|260|fragile
Ada kahvesi çuvalları|Island coffee sacks|78|850|dry
Limon bahçesi kasaları|Lemon orchard crates|26|1130|cold
Baharat değirmenleri|Spice mills|30|305|fragile
Rıhtım çiçek tezgâhları|Waterfront flower stalls|427|920|heavy
Büyük ada pazarı|Grand island market|058|1275|cold`;
export type Goal = "fast" | "cheap" | "green";
export const goals: Goal[] = ["fast", "cheap", "green"];
export const scenarios = manifest.split("\n").map((line, i) => {
  const [tr, en, route, weight, gear] = line.split("|");
  const stops = [...route].map(Number);
  const goal = goals[i % 3];
  const kg = Number(weight);
  const budget =
    i === 0
      ? 205
      : Math.round(125 + kg / 13 + ((i * 31) % 95) + (route.length - 2) * 80);
  const deadline =
    i === 0
      ? 74
      : Math.round(64 + kg / 26 + ((i * 13) % 70) + (route.length - 2) * 68);
  return {
    id: i + 1,
    title: [tr, en],
    stops,
    kg,
    gear,
    goal,
    budget,
    deadline,
    surge: i % 4,
    incident: i % 5,
  };
});
export type Mission = (typeof scenarios)[number];
