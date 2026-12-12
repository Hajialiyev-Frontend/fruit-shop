# Şirin Meyvə — meyvə və tərəvəz mağazası

Yalnız frontend (TypeScript → JavaScript). Backend, server və verilənlər bazası yoxdur.

## Açmaq

Heç nə quraşdırmaq lazım deyil: `index.html` faylına iki dəfə klikləyin (və ya VS Code-da Live Server ilə açın).
Admin üçün `admin.html` faylını açın.

## Kodu dəyişəndə

`src/*.ts` fayllarını redaktə edin, sonra (Node.js lazımdır):

```
npm install
npm run build
```

Bu, `src/` qovluğunu `js/` qovluğuna kompilyasiya edir. `js/` qovluğu hazır göndərilib, ona görə sadəcə açmaq üçün build lazım deyil.

## Vacib ayarlar

- **WhatsApp nömrəsi:** `src/config.ts` (və ya build etmirsinizsə `js/config.js`) faylında `whatsapp` dəyərini öz nömrənizlə əvəz edin (məs. `994501234567`). Sifarişlər bu nömrəyə WhatsApp mesajı kimi gedir.
- **Məhsullar:** `src/data.ts`. `wiki` sahəsi Vikipediya məqaləsinin adıdır, şəkil oradan götürülür.
- **Qiymətlər:** `src/prices.ts`.

## Şəkillər

Hər məhsulun şəkli Vikipediya / Wikimedia Commons-dan (açıq lisenziya, reklamsız) sayt açılanda rəsmi API ilə götürülür və brauzerdə 7 gün saxlanılır. İnternet yoxdursa və ya şəkil yüklənməsə, məhsul emoji ilə göstərilir.

## Admin paneli (admin.html)

Parol SHA-256 hash kimi `config` faylındadır. Panel qiymətləri dəyişir, amma server olmadığı üçün dəyişiklik yalnız admin brauzerində saxlanır.
Müştərilərə çatdırmaq üçün: **"Dərc üçün kopyala"** → çıxan mətni `js/prices.js` (və `src/prices.ts`) faylının məzmunu ilə əvəz edin → saytı yenidən yerləşdirin.

Diqqət: admin girişi brauzerdə yoxlanılır, bu real təhlükəsizlik deyil, yalnız təsadüfi dəyişikliklərin qarşısını alır. Müştərilərin qiymətini yalnız `prices` faylı müəyyən edir.
# fruit-shop
