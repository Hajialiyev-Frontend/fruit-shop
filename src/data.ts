interface Product {
  id: number;
  name: string;
  group: "Meyvələr" | "Tərəvəzlər";
  category: string;
  unit: string;
  emoji: string;
  color: string; // şəkil yüklənənə qədər görünən pastel fon
  description: string;
  origin: string;
  wiki: string; // Vikipediya məqaləsinin adı: şəkil oradan götürülür
  badge?: string;
}

// Məhsul əlavə etmək üçün bu siyahıya yeni sətir yazın, qiyməti isə prices.ts faylına əlavə edin.
const PRODUCTS: Product[] = [
  { id: 1, name: "Qırmızı alma", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍎", color: "#ffd6d6", description: "Şirin, xırtıldayan və şirəli. Qəbələ bağlarından təzə dərilib.", origin: "Qəbələ", wiki: "Apple", badge: "Çox satılan" },
  { id: 2, name: "Armud", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍐", color: "#e6f2c9", description: "Yumşaq, ətirli və balı gəlir. Desertlər və kompot üçün ideal.", origin: "Quba", wiki: "Pear" },
  { id: 3, name: "Şaftalı", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍑", color: "#ffe0cc", description: "Məxmər qabıqlı, bal kimi şirin şaftalı.", origin: "Şamaxı", wiki: "Peach", badge: "Mövsümi" },
  { id: 4, name: "Gilas", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍒", color: "#ffc9d3", description: "Tünd qırmızı, şirəli gilas — hər dişləmədə yay dadı.", origin: "Quba", wiki: "Cherry" },
  { id: 5, name: "Üzüm", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍇", color: "#e4d6f7", description: "Çəyirdəksiz, şirin üzüm salxımları.", origin: "Şamaxı", wiki: "Grape" },
  { id: 6, name: "Çiyələk", group: "Meyvələr", category: "Giləmeyvə", unit: "qab", emoji: "🍓", color: "#ffd0d9", description: "Ətirli və yumşaq çiyələk, 500 qramlıq qabda.", origin: "Quba", wiki: "Strawberry", badge: "Təzə" },
  { id: 7, name: "Qaragilə", group: "Meyvələr", category: "Giləmeyvə", unit: "qab", emoji: "🫐", color: "#d6dcf7", description: "Antioksidantla zəngin, xoş turşməzə giləmeyvə.", origin: "Zaqatala", wiki: "Blueberry" },
  { id: 8, name: "Portağal", group: "Meyvələr", category: "Sitrus", unit: "kq", emoji: "🍊", color: "#ffe2bd", description: "Şirəsi bol, C vitamini ilə dolu portağal.", origin: "Lənkəran", wiki: "Orange (fruit)", badge: "Çox satılan" },
  { id: 9, name: "Limon", group: "Meyvələr", category: "Sitrus", unit: "kq", emoji: "🍋", color: "#fff3b8", description: "Çay, salat və içkilər üçün ətirli limon.", origin: "Lənkəran", wiki: "Lemon" },
  { id: 10, name: "Banan", group: "Meyvələr", category: "Tropik", unit: "kq", emoji: "🍌", color: "#fff1b0", description: "Yumşaq və doyurucu, səhər yeməyinin dostu.", origin: "Ekvador", wiki: "Banana" },
  { id: 11, name: "Ananas", group: "Meyvələr", category: "Tropik", unit: "ədəd", emoji: "🍍", color: "#fff0a8", description: "Tropik şirinlik və yüngül turşluq bir arada.", origin: "Kosta-Rika", wiki: "Pineapple" },
  { id: 12, name: "Manqo", group: "Meyvələr", category: "Tropik", unit: "kq", emoji: "🥭", color: "#ffdca8", description: "Kremli, bal dadlı yetişmiş manqo.", origin: "Braziliya", wiki: "Mango", badge: "Yeni" },
  { id: 13, name: "Kivi", group: "Meyvələr", category: "Tropik", unit: "kq", emoji: "🥝", color: "#d9f0c4", description: "Yaşıl, şirəli və vitamin dolu kivi.", origin: "Yeni Zelandiya", wiki: "Kiwifruit" },
  { id: 14, name: "Kokos", group: "Meyvələr", category: "Tropik", unit: "ədəd", emoji: "🥥", color: "#efe6dc", description: "Təbii kokos suyu və ləzzətli ətli içlik.", origin: "Şri-Lanka", wiki: "Coconut" },
  { id: 15, name: "Qarpız", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍉", color: "#ffd3dc", description: "Sərinləşdirici, şəkər kimi şirin qarpız.", origin: "Biləsuvar", wiki: "Watermelon", badge: "Mövsümi" },
  { id: 16, name: "Qovun", group: "Meyvələr", category: "Bağ meyvələri", unit: "kq", emoji: "🍈", color: "#e3f4cf", description: "Ətirli, bal kimi yumşaq qovun.", origin: "Salyan", wiki: "Cantaloupe" },
  { id: 17, name: "Pomidor", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "kq", emoji: "🍅", color: "#ffd5cc", description: "Ətli, şirəli və ətirli pomidor. Salat üçün əvəzsizdir.", origin: "Lənkəran", wiki: "Tomato", badge: "Çox satılan" },
  { id: 18, name: "Xiyar", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "kq", emoji: "🥒", color: "#dcf2cf", description: "Xırtıldayan və sərinləşdirici təzə xiyar.", origin: "Göyçay", wiki: "Cucumber" },
  { id: 19, name: "Badımcan", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "kq", emoji: "🍆", color: "#e4d6f7", description: "Qovurma və dolma üçün əla, yumşaq ətli badımcan.", origin: "Ağsu", wiki: "Eggplant" },
  { id: 20, name: "Bolqar bibəri", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "kq", emoji: "🫑", color: "#d9f3e4", description: "Şirin, rəngarəng və vitaminlə zəngin bibər.", origin: "Gəncə", wiki: "Bell pepper" },
  { id: 21, name: "Qarğıdalı", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "ədəd", emoji: "🌽", color: "#fff3b8", description: "Şirin, yumşaq dənli bişirmə qarğıdalısı.", origin: "Beyləqan", wiki: "Sweet corn", badge: "Mövsümi" },
  { id: 22, name: "Kök", group: "Tərəvəzlər", category: "Kök tərəvəzlər", unit: "kq", emoji: "🥕", color: "#ffe0c2", description: "Şirin, xırtıldayan və karotinlə dolu kök.", origin: "Quba", wiki: "Carrot" },
  { id: 23, name: "Kartof", group: "Tərəvəzlər", category: "Kök tərəvəzlər", unit: "kq", emoji: "🥔", color: "#f1e3d0", description: "Qızartma, püre və sup üçün ideal kartof.", origin: "Quba", wiki: "Potato", badge: "Çox satılan" },
  { id: 24, name: "Soğan", group: "Tərəvəzlər", category: "Kök tərəvəzlər", unit: "kq", emoji: "🧅", color: "#f7e4d3", description: "Hər yeməyin əsası, ətirli sarı soğan.", origin: "Şamaxı", wiki: "Onion" },
  { id: 25, name: "Sarımsaq", group: "Tərəvəzlər", category: "Kök tərəvəzlər", unit: "kq", emoji: "🧄", color: "#f4eee6", description: "Kəskin ətirli yerli sarımsaq.", origin: "Gəncə", wiki: "Garlic" },
  { id: 26, name: "Brokoli", group: "Tərəvəzlər", category: "Yaşıllıq", unit: "kq", emoji: "🥦", color: "#d4efcb", description: "Yüngül buxarda bişirmək üçün təzə brokoli.", origin: "Quba", wiki: "Broccoli", badge: "Təzə" },
  { id: 27, name: "Kələm", group: "Tərəvəzlər", category: "Yaşıllıq", unit: "kq", emoji: "🥬", color: "#dff3d0", description: "Salat və turşu üçün sıx, təzə kələm.", origin: "Quba", wiki: "Cabbage" },
  { id: 28, name: "Lobya", group: "Tərəvəzlər", category: "Yaşıllıq", unit: "kq", emoji: "🫛", color: "#e2f4c8", description: "Yumşaq, təzə yaşıl lobya.", origin: "Zaqatala", wiki: "Green bean" },
  { id: 29, name: "Göbələk", group: "Tərəvəzlər", category: "Yaşıllıq", unit: "qab", emoji: "🍄", color: "#efe6dc", description: "Təzə şampinyon göbələyi, 500 qramlıq qabda.", origin: "Şəki", wiki: "Agaricus bisporus" },
  { id: 30, name: "Acı bibər", group: "Tərəvəzlər", category: "Yay tərəvəzləri", unit: "kq", emoji: "🌶️", color: "#ffcfcf", description: "Yeməklərə ədviyyat qatan acı qırmızı bibər.", origin: "Gəncə", wiki: "Chili pepper" },
];
