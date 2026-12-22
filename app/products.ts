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
const standardSizes=["6","8","10","12","14","16"];

export const products:Product[]=[
  {
    id:"dantil-scarf",name:"Dantil Scarf",price:5000,category:"Scarves",collection:collectionName,image:"scarf-duo.jpg",
    gallery:["scarf-duo.jpg","scarf.jpg","scarf-detail.jpg"],
    description:"A flowing scarf finished with a floral lace border. The distinctive detailing brings an elegant touch to everyday styling.",
    colours:[{name:"Crimson",hex:"#a41e32",image:"scarf.jpg"},{name:"Orange",hex:"#dd792d"}],
    sizes:[],measurements:[],
  },
  {
    id:"allure-top",name:"Allure Top",price:14000,category:"Tops",collection:collectionName,image:"top.jpg",
    gallery:["top.jpg","top-detail.jpg","top-red.jpg","top-orange.jpg"],
    description:"A long-sleeved top with an elegant draped neckline and gathered detailing.",
    colours:[{name:"Chocolate",hex:"#3b2119",image:"top.jpg"},{name:"Red",hex:"#a41e32",image:"top-red.jpg"},{name:"Coral",hex:"#e9774b",image:"top-orange.jpg"}],
    sizes:standardSizes,measurements:["Bust","Waist","Top length","Sleeve length"],
  },
  {
    id:"zebra-print-abaya",name:"Zebra Print Abaya",price:25000,category:"Abayas",collection:collectionName,image:"abaya.jpg",
    gallery:["abaya.jpg","abaya-full.jpg","abaya-detail.jpg"],
    description:"A flowing full-length abaya with a striking zebra print and a coordinated head covering.",
    colours:[{name:"Black & ivory",hex:"#3b312a",image:"abaya.jpg"}],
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

export const featuredProducts=products.filter(product=>product.collection===collectionName);
export const shopCategories=["Shop all","Collections","Scarves","Abayas","Tops","Accessories","Dresses"] as const;
export type ShopCategory=typeof shopCategories[number];
export const shopSortOptions=[
  {value:"default",label:"Default sorting"},
  {value:"latest",label:"Sort by latest pieces"},
  {value:"price-low",label:"Sort by price: Low to high"},
  {value:"price-high",label:"Sort by price: High to low"},
] as const;
export type ShopSort=typeof shopSortOptions[number]["value"];
export function getShopProducts(category:ShopCategory,sort:ShopSort){
  const result=products.filter(product=>category==="Shop all"||(category==="Collections"?Boolean(product.collection):product.category===category));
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
