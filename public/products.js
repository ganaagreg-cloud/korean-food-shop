// The products as buyers see them: pictures, texts in three languages and nutrition.
// Prices are in server/settings.js, under the same id.
// n, names and ingredients were checked against the four label drawings (2026-11-25). The labels themselves
// give soup and chicken the same numbers, and ribs and hang the same. soy: the label names soy sauce or soybean paste.
// n: energy, protein, fat, carbohydrates, salt per 100 g. mn/ko/en: name, description, ingredients.
const B='images/';
const P=[
{id:'soup',bowl:B+'soup-bowl.webp',kr:'백감자탕',g:1500,dish:B+'soup-dish.jpg',card:B+'soup-card.webp',pack:B+'soup-pack.webp',n:['101.50','6.34','5.12','7.52','1.14'],
 mn:['Гахайн махтай ясны шөл','Гахайн нурууны ястай өтгөрүүлж баяжуулсан амтат солонгос уламжлалт шөл','Гахайн нурууны яс, төмс, перилла навч, ногоон сонгино, цагаан гаа'],
 ko:['백감자탕','돼지 등뼈를 진하게 우려낸 한국 전통 탕','돼지 등뼈, 감자, 깻잎, 대파, 생강'],
 en:['White pork bone soup','Rich and flavorful traditional Korean pork back-bone soup','Pork loin, potatoes, perilla leaves, green onions, ginger']},
{id:'chicken',bowl:B+'chicken-bowl.webp',kr:'닭도리탕',g:1500,dish:B+'chicken-pot.webp',card:B+'chicken-pot.webp',table:B+'chicken-table-close.webp',soy:true,pack:B+'chicken-pack.webp',n:['101.50','6.34','5.12','7.52','1.14'],
 mn:['Тагтуритан','Чихэрлэг амт, халуун ногооны төгс зохицол','Тахианы мах, давс, гучужан, гучугару, бөөрөнхий сонгино'],
 ko:['닭도리탕','달콤함과 매콤함이 어우러진 닭볶음','닭고기, 고춧가루, 고추장, 간장, 마늘, 설탕'],
 en:['Tagdoritang, spicy chicken stew','The perfect blend of sweetness and Korean heat','Chicken, gochugaru, gochujang, soy sauce, garlic, sugar']},
{id:'ribs',bowl:B+'ribs-bowl.webp',kr:'돼지갈비찜',g:1300,dish:B+'ribs-dish.jpg',card:B+'ribs-card.webp',pack:B+'ribs-pack.webp',n:['92.10','9.40','4.96','2.48','1.30'],
 mn:['Гахайн амталсан хавирга','Гахайн хавиргатай, зөөлөн чанаж болгосон амтат солонгос уламжлалт хоол','Гахайн хавирга, төмс, бөөрөнхий сонгино, ногоон сонгино, нухсан сармис'],
 ko:['돼지갈비찜','달콤짭조름하게 졸인 부드러운 돼지갈비','돼지갈비, 감자, 양파, 대파, 다진 마늘'],
 en:['Seasoned pork ribs','Sweet and savory Korean braised pork ribs','Pork ribs, potatoes, onions, green onions, mashed garlic']},
{id:'hang',bowl:B+'hang-bowl.webp',kr:'뼈해장국',g:1500,dish:B+'hang-dish.jpg',card:B+'hang-card.webp',soy:true,pack:B+'hang-pack.webp',n:['92.10','9.40','4.96','2.48','1.30'],
 mn:['Бёхэжангүг','Жинхэнэ солонгос амтыг танд мэдрүүлнэ','Солонгос шар буурцгийн жан, цагаан гаа, сармис, бөөрөнхий сонгино, ногоон сонгино'],
 ko:['뼈해장국','정통 한국의 맛 그대로','한국 간장, 생강, 마늘, 양파, 대파'],
 en:['Pork bone hangover soup','The authentic taste of Korea','Korean soy sauce, ginger, garlic, onion, green onion']}];
