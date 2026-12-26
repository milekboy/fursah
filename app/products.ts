export type Colour = {name:string;hex:string;image?:string};
export type Category="Scarves"|"Abayas"|"Tops"|"Accessories"|"Dresses";
export type Product = {
  id:string;
  name:string;
  price:number;
  image:string|null;
  category:Category;
  collection?:string;
  gallery:string[];
  description:string;
  colours:Colour[];
  sizes:string[];
  measurements:string[];
};

export const collectionName="The 2/1 Collection";
export const sizeGuide = [
  {size:"6", bust:34, waist:26, hips:37},
  {size:"8", bust:36, waist:30, hips:39},
  {size:"10", bust:38, waist:32, hips:42},
  {size:"12", bust:40, waist:34, hips:44},
  {size:"14", bust:42, waist:36, hips:46},
  {size:"16", bust:44, waist:38, hips:48},
  {size:"18", bust:46, waist:40, hips:50},
  {size:"20", bust:48, waist:42, hips:52},
  {size:"24", bust:50, waist:44, hips:56},
];
const standardSizes=sizeGuide.map(row=>row.size);

export const products:Product[]=[
  {
    id:"dantil-scarf",name:"Dantil Scarf",price:5000,category:"Scarves",collection:collectionName,image:"scarf-duo.jpg",
    gallery:["scarf-duo.jpg","scarf.jpg","scarf-detail.jpg"],
    description:"A flowing scarf finished with a floral lace border. The distinctive detailing brings an elegant touch to everyday styling.",
    colours:[{name:"Crimson",hex:"#a41e32",image:"scarf.jpg"},{name:"Orange",hex:"#dd792d",image:"scarf-duo.jpg"},{name:"Blue",hex:"#264d9b"}],
    sizes:[],measurements:[],
  },
  {
    id:"allure-top",name:"Allure Top",price:14000,category:"Tops",collection:collectionName,image:"top.jpg",
    gallery:["top.jpg","top-orange.jpg","top-red.jpg","top-detail.jpg"],
    description:"A long-sleeved top with an elegant draped neckline and gathered detailing.",
    colours:[{name:"Brown",hex:"#482818",image:"top.jpg"},{name:"Peach",hex:"#f79d79",image:"top-orange.jpg"},{name:"Wine",hex:"#84142d",image:"top-red.jpg"}],
    sizes:standardSizes,measurements:["Bust","Waist","Top length","Sleeve length"],
  },
  {
    id:"zebra-print-abaya",name:"Zebra Print Abaya",price:25000,category:"Abayas",collection:collectionName,image:"abaya.jpg",
    gallery:["abaya.jpg","abaya-full.jpg","abaya-detail.jpg"],
    description:"A flowing full-length abaya with a striking zebra print and a coordinated head covering.",
    colours:[{name:"Black & white",hex:"linear-gradient(90deg,#090909 50%,#fff 50%)",image:"abaya.jpg"}],
    sizes:standardSizes,measurements:["Bust","Waist","Hips","Full length","Sleeve length"],
  },
  {
    id:"solene-dress",name:"Solène Dress",price:35000,category:"Dresses",collection:collectionName,image:"dress.jpg",
    gallery:["dress.jpg","dress-full.jpg","dress-editorial.jpg"],
    description:"An elegant gold-toned dress with textured detailing, flowing tiers and softly flared cuffs.",
    colours:[{name:"Gold",hex:"#c9a65a",image:"dress.jpg"}],
    sizes:standardSizes,measurements:["Bust","Waist","Hips","Full length","Sleeve length"],
  },
  {
    id:"plain-chiffon",name:"Plain Chiffon",price:4000,category:"Scarves",image:null,gallery:[],
    description:"Plain chiffon scarf from the Fursah scarves range.",
    colours:[],sizes:[],measurements:[],
  },
  {
    id:"pashmina",name:"Pashmina",price:6000,category:"Scarves",image:null,gallery:[],
    description:"Pashmina scarf from the Fursah scarves range.",
    colours:[],sizes:[],measurements:[],
  },
  {
    id:"leilani-abaya-set",name:"Leilani Abaya Set",price:25000,category:"Abayas",image:null,gallery:[],
    description:"The Leilani abaya set from Fursah.",
    colours:[],sizes:standardSizes,measurements:["Bust","Waist","Hips","Full length","Sleeve length"],
  },
  {
    id:"inner-cap",name:"Inner Cap",price:2000,category:"Accessories",image:null,gallery:[],
    description:"An inner cap for wearing beneath your scarf.",
    colours:[],sizes:[],measurements:[],
  },
  {
    id:"hijab-tape",name:"Hijab Tape",price:3500,category:"Accessories",image:null,gallery:[],
    description:"Hijab tape for securing your scarf in place.",
    colours:[],sizes:[],measurements:[],
  },
];

export const featuredProducts=products.filter(product=>product.image && product.category!=="Scarves");
export const shopCategories=["Shop all","Collections","Scarves","Abayas","Tops","Accessories","Dresses"] as const;
export type ShopCategory=typeof shopCategories[number];
export const shopSortOptions=[
  {value:"default",label:"Default sorting"},
  {value:"latest",label:"Sort by latest pieces"},
  {value:"price-low",label:"Sort by price: Low to high"},
  {value:"price-high",label:"Sort by price: High to low"},
] as const;
export type ShopSort=typeof shopSortOptions[number]["value"];
function searchText(text:string){
  return text.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}

export function getShopProducts(category:ShopCategory,sort:ShopSort,query=""){
  const terms=searchText(query).split(" ").filter(Boolean);
  const result=products.filter(product=>{
    if(category==="Collections" && !product.collection)return false;
    if(category!=="Shop all" && category!=="Collections" && product.category!==category)return false;
    if(!query.trim())return category!=="Shop all" || product.id!=="dantil-scarf";

    const description=searchText([
      product.name, product.category, product.collection, product.description,
      ...product.colours.map(colour=>colour.name),
    ].join(" "));
    return terms.length>0 && terms.every(term=>description.includes(term));
  });
  if(sort==="price-low")return result.sort((a,b)=>a.price-b.price);
  if(sort==="price-high")return result.sort((a,b)=>b.price-a.price);
  if(sort==="latest"){
    const releaseOrder=["allure-top","dantil-scarf","zebra-print-abaya","solene-dress"];
    const rank=(product:Product)=>{const index=releaseOrder.indexOf(product.id);return index<0?releaseOrder.length:index;};
    return result.sort((a,b)=>rank(a)-rank(b));
  }
  return result;
}
export const formatPrice=(price:number)=>"₦"+price.toLocaleString("en-NG");
export const campaignImage=(file:string)=>"/campaign/"+file;

export const productUrl=(id:string)=>"/shop?product="+encodeURIComponent(id);
