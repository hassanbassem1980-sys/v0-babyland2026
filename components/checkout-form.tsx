"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, User, Phone, MapPin, Truck, CreditCard, ArrowRight, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface CartItem {
  id: string
  code: string
  name: string
  price: number
  quantity: number
}

interface CheckoutFormProps {
  cart: CartItem[]
  onOrderComplete: (orderId: string) => void
  onBack: () => void
}

interface OrderData {
  customerName: string
  shopName: string
  phoneNumber: string
  address: string
  deliveryDate: string
  shippingCompany: string
  depositMethod: string
  depositAmount: number
}

const existingCustomers = [
  { name: "رحاب", shopName: "بيبي كيوت", address: "شبين الكوم المنوفيه", phone: "1110912091" },
  { name: "Yassin", shopName: "Bassem", address: "Giza", phone: "1033110143" },
  { name: "محمد سامي", shopName: "ابوريا", address: "منوف المنوفيه", phone: "1066826936" },
  { name: "ايه وحيد", shopName: "بافتا بيبي ستور", address: "بني سويف ش الاباصيري", phone: "1100664891" },
  { name: "مصطفى", shopName: "مستر بيبى", address: "الواسطى بنى سويف", phone: "1000767629" },
  { name: "نادر عادل شوقى", shopName: "بونيتا", address: "السويس", phone: "1288077641" },
  { name: "مكتب", shopName: "هاله مصبح", address: "طهطا بسوهاج", phone: "1032887364" },
  { name: "حازم علي", shopName: "Boss baby", address: "بني سويف", phone: "1277767981" },
  { name: "ابوعمار", shopName: "ابوعمار", address: "القاهره النعام عين شمس", phone: "1143695161" },
  { name: "حسن سامى", shopName: "سنتر منار", address: "كفر الشيخ/الحامول", phone: "1067524544" },
  { name: "محمد بدر", shopName: "بامبينو اسيوط", address: "أسيوط شارع الجمهوريه", phone: "1044315571" },
  { name: "الاء احمد", shopName: "ليندا ستور", address: "طما . سوهاج", phone: "1091490943" },
  { name: "محل", shopName: "ببرونه", address: "اسكندريه فيلمينج", phone: "1144458758" },
  { name: "مريم محمد الشريف", shopName: "روزي شوبينج", address: "ارض ادمون اخر شارع جامع عطا", phone: "1002233097" },
  {
    name: "اميره مهدى",
    shopName: "baby store",
    address: "البحيره دمنهور شارع المشير ابو غزاله برج بركات الدور الاول",
    phone: "1112178886",
  },
  {
    name: "يارا الجندى",
    shopName: "memo",
    address: "البحيره دمنهور اخر شارع دار الامومه عند نعيم منظفات",
    phone: "1552459900",
  },
  {
    name: "بيلا بورسعيد",
    shopName: "بيلا بيبي",
    address: "بورسعيد حي الشرق شارع 23 يوليو بجوار بنك ابو ظبي الاول مصر",
    phone: "201004263363",
  },
  { name: "رضا الدبور", shopName: "رضا", address: "شبين الكوم", phone: "201006069835" },
  { name: "محمد عثمان", shopName: "بيبي شوب", address: "المنوفية شبين الكوم", phone: "1006999091" },
  { name: "زين", shopName: "مكتب زين", address: "السادات", phone: "1098242873" },
  { name: "محمد مصطفي", shopName: "هاودي كيدز", address: "طنطا", phone: "1276264019" },
  { name: "د عمر علام", shopName: "فروزين", address: "سوهاج شارع 16", phone: "1123770448" },
  { name: "احمد اشرف", shopName: "باندا", address: "ميت غمر", phone: "1207419368" },
  { name: "مصطفى جمعه", shopName: "هارفي", address: "عين شمس", phone: "1000072278" },
  { name: "منة الله محمود", shopName: "نيمو اند دوري", address: "الاسماعيليه", phone: "1003828259" },
  {
    name: "صفا الحسيني",
    shopName: "الملكه",
    address: "المنصوره - منيه النصر - الرياض - محل الملكه",
    phone: "1022839010",
  },
  { name: "اشرف حمدي فرحات", shopName: "نيمو كيدز", address: "منوفيه بركة السبع", phone: "1095459321" },
  { name: "مشير مراد", shopName: "خوخه كيدز", address: "سوهاج شارع الكاشف", phone: "1223271122" },
  { name: "محمد نصر", shopName: "Kidz cloud", address: "السويس شارع هدي شعراوي", phone: "1061160243" },
  { name: "احمد قنديل", shopName: "محل بابلز", address: "الدلنجات البحيره", phone: "1095198342" },
  { name: "محمد صبري", shopName: "كوكوبي", address: "اسكندرية ميامي", phone: "1099997574" },
  { name: "احمد تركي", shopName: "باندا", address: "اسكندريه ادكو", phone: "1282822433" },
  { name: "وليد رياض", shopName: "بيبي بير", address: "اكتوبر", phone: "1014446584" },
  { name: "عمرو العربى", shopName: "أى كيدز", address: "شبين الكوم - المنوفية", phone: "1099930331" },
  { name: "توي اند جوي", shopName: "توي اند جوى", address: "شارح الجلاء محافظة سوهاج", phone: "201099650552" },
  { name: "توفيق عزام", shopName: "عزام", address: "السنطة ش الجمهورية", phone: "1092394604" },
  { name: "محمد يونس", shopName: "محل النونو", address: "مرسي مطروح", phone: "1555064957" },
  { name: "خالد فتحله", shopName: "خالد", address: "هرم", phone: "1093979300" },
  { name: "محمود البكري", shopName: "هاوس كيدز", address: "كوم حمادة البحيرة", phone: "201064010012" },
  { name: "محمد عوض", shopName: "ميني مي", address: "شبراخيت البحيره", phone: "1555390385" },
  { name: "محمود كيدز هاوس", shopName: "كيدز هاوس", address: "بني سويف", phone: "201006648606" },
  { name: "سيد حسين", shopName: "بيبي ماكس", address: "الاسماعيليه", phone: "1202908365" },
  { name: "نهي هاني", shopName: "كيوت بيبي السادات", address: "السادات", phone: "1012478222" },
  { name: "بطوط", shopName: "بطوط اسكندريه", address: "ادكو اسكندريه", phone: "1114390093" },
  { name: "ايمن مكرم", shopName: "كيو كيو", address: "المحله الكبري.", phone: "1200400259" },
  { name: "محمد عاطف", shopName: "بيبي ستور", address: "أسيوط ش الجمهوريه", phone: "1003319060" },
  { name: "احمد شعبان", shopName: "بيبي زون", address: "الغربيه سمنود", phone: "1222599918" },
  { name: "حنان علي محمود", shopName: "هاي بيبي", address: "٤٣شارع عباس العقاد", phone: "1152382811" },
  { name: "دعاء رزق", shopName: "سنتر روفانا", address: "البحيره ابوحمص", phone: "1229273723" },
  { name: "فرج", shopName: "فرج", address: "مرسي مطروح", phone: "1064308555" },
  { name: "بدر", shopName: "بيبي هاوس", address: "فيصل", phone: "1148721695" },
  { name: "محمد عبد الحميد", shopName: "بيبي لاند", address: "الجيزة", phone: "1012345678" },
  { name: "أحمد محمود", shopName: "كيدز ورلد", address: "القاهرة", phone: "1098765432" },
  { name: "فاطمة علي", shopName: "بيبي شوب", address: "الإسكندرية", phone: "1123456789" },
  { name: "محمد حسن", shopName: "ليتل ستار", address: "طنطا", phone: "1087654321" },
  { name: "نورا أحمد", shopName: "بيبي كير", address: "المنصورة", phone: "1156789012" },
  { name: "عمر سعد", shopName: "كيوت بيبي", address: "أسيوط", phone: "1034567890" },
  { name: "مريم محمد", shopName: "بيبي ستايل", address: "سوهاج", phone: "1145678901" },
  { name: "أحمد سالم", shopName: "كيدز هاوس", address: "قنا", phone: "1056789019" },
  { name: "هدى عبد الله", shopName: "بيبي زون", address: "الأقصر", phone: "1189012345" },
  { name: "محمد فتحي", shopName: "ليتل وان", address: "أسوان", phone: "1090123456" },
  { name: "سارة أحمد", shopName: "بيبي ماركت", address: "الفيوم", phone: "1101234567" },
  { name: "علي محمد", shopName: "كيدز لاند", address: "بني سويف", phone: "1012345679" },
  { name: "ريم سعد", shopName: "بيبي ورلد", address: "المنيا", phone: "1123456780" },
  { name: "أحمد عبد الرحمن", shopName: "ليتل بيبي", address: "ملوي", phone: "1034567891" },
  { name: "نادية محمد", shopName: "بيبي كورنر", address: "سمالوط", phone: "1145678902" },
  { name: "محمد عادل", shopName: "كيدز ستور", address: "مغاغة", phone: "1056789013" },
  { name: "أمل أحمد", shopName: "بيبي سنتر", address: "العدوة", phone: "1167890124" },
  { name: "حسام علي", shopName: "ليتل كيدز", address: "ديرمواس", phone: "1078901235" },
  { name: "منى محمد", shopName: "بيبي هوم", address: "أبو قرقاص", phone: "1189012346" },
  { name: "أحمد رضا", shopName: "كيدز بلاس", address: "الواسطى", phone: "1090123457" },
  { name: "فاطمة سعد", shopName: "بيبي تايم", address: "ناصر", phone: "1101234568" },
  { name: "محمد جمال", shopName: "ليتل هوم", address: "ببا", phone: "1012345680" },
  { name: "هالة أحمد", shopName: "بيبي لوف", address: "الفشن", phone: "1123456781" },
  { name: "عبد الله محمد", shopName: "كيدز جوي", address: "إهناسيا", phone: "1034567892" },
  { name: "سارة أحمد", shopName: "بيبي ماركت", address: "الفيوم", phone: "1101234567" },
  { name: "علي محمد", shopName: "كيدز لاند", address: "بني سويف", phone: "1012345679" },
  { name: "ريم سعد", shopName: "بيبي ورلد", address: "المنيا", phone: "1123456780" },
  { name: "أحمد عبد الرحمن", shopName: "ليتل بيبي", address: "ملوي", phone: "1034567891" },
  { name: "نادية محمد", shopName: "بيبي كورنر", address: "سمالوط", phone: "1145678902" },
  { name: "محمد عادل", shopName: "كيدز ستور", address: "مغاغة", phone: "1056789013" },
  { name: "أمل أحمد", shopName: "بيبي سنتر", address: "العدوة", phone: "1167890124" },
  { name: "حسام علي", shopName: "ليتل كيدز", address: "ديرمواس", phone: "1078901235" },
  { name: "منى محمد", shopName: "بيبي هوم", address: "أبو قرقاص", phone: "1189012346" },
  { name: "أحمد رضا", shopName: "كيدز بلاس", address: "الواسطى", phone: "1090123457" },
  { name: "فاطمة سعد", shopName: "بيبي تايم", address: "ناصر", phone: "1101234568" },
  { name: "محمد جمال", shopName: "ليتل هوم", address: "ببا", phone: "1012345680" },
  { name: "هالة أحمد", shopName: "بيبي لوف", address: "الفشن", phone: "1123456781" },
  { name: "عبد الله محمد", shopName: "كيدز جوي", address: "إهناسيا", phone: "1034567892" },
  { name: "سمر علي", shopName: "بيبي دريم", address: "سدس", phone: "1145678903" },
  { name: "أحمد فاروق", shopName: "ليتل جوي", address: "أطفيح", phone: "1056789014" },
  { name: "نهال محمد", shopName: "بيبي سمايل", address: "العياط", phone: "1167890125" },
  { name: "محمد طارق", shopName: "كيدز هابي", address: "الصف", phone: "1078901236" },
  { name: "رانيا أحمد", shopName: "بيبي شاين", address: "البدرشين", phone: "1189012347" },
  { name: "أحمد نبيل", shopName: "ليتل شاين", address: "الحوامدية", phone: "1090123458" },
  { name: "دينا محمد", shopName: "بيبي بلوم", address: "كرداسة", phone: "1101234569" },
  { name: "محمد شريف", shopName: "كيدز بلوم", address: "أوسيم", phone: "1012345681" },
  { name: "إيمان علي", shopName: "بيبي جلو", address: "كيت كات", phone: "1123456782" },
  { name: "أحمد وائل", shopName: "ليتل جلو", address: "إمبابة", phone: "1034567893" },
  { name: "سهام محمد", shopName: "بيبي فلاور", address: "الوراق", phone: "1145678904" },
  { name: "محمد أيمن", shopName: "كيدز فلاور", address: "الدقي", phone: "1056789015" },
  { name: "نسرين أحمد", shopName: "بيبي ستار", address: "المهندسين", phone: "1167890126" },
  { name: "أحمد حسام", shopName: "ليتل ستار", address: "الزمالك", phone: "1078901237" },
  { name: "ليلى محمد", shopName: "بيبي مون", address: "جاردن سيتي", phone: "1189012348" },
  { name: "محمد رامي", shopName: "كيدز مون", address: "القصر العيني", phone: "1090123459" },
  { name: "غادة علي", shopName: "بيبي صن", address: "المنيل", phone: "1101234570" },
  { name: "أحمد مصطفى", shopName: "ليتل صن", address: "فم الخليج", phone: "1012345682" },
  { name: "رشا محمد", shopName: "بيبي رين", address: "مصر الجديدة", phone: "1123456783" },
  { name: "محمد عمرو", shopName: "كيدز رين", address: "النزهة", phone: "1034567894" },
  { name: "هند أحمد", shopName: "بيبي كلاود", address: "مدينة نصر", phone: "1145678905" },
  { name: "أحمد سامي", shopName: "ليتل كلاود", address: "التجمع الأول", phone: "1056789016" },
  { name: "نوال محمد", shopName: "بيبي سكاي", address: "التجمع الخامس", phone: "1167890127" },
  { name: "محمد هاني", shopName: "كيدز سكاي", address: "الرحاب", phone: "1078901238" },
  { name: "سلمى علي", shopName: "بيبي أوشن", address: "المقطم", phone: "1189012349" },
  { name: "أحمد كريم", shopName: "ليتل أوشن", address: "المعادي", phone: "1090123460" },
  { name: "ياسمين محمد", shopName: "بيبي ريفر", address: "حلوان", phone: "1101234571" },
  { name: "محمد ياسر", shopName: "كيدز ريفر", address: "15 مايو", phone: "1012345683" },
  { name: "أميرة أحمد", shopName: "بيبي ليك", address: "التبين", phone: "1123456784" },
  { name: "أحمد محمود", shopName: "ليتل ليك", address: "طرة", phone: "1034567895" },
  { name: "شيماء محمد", shopName: "بيبي فوريست", address: "البساتين", phone: "1145678906" },
  { name: "محمد إبراهيم", shopName: "كيدز فوريست", address: "دار السلام", phone: "1056789017" },
  { name: "رحمة علي", shopName: "بيبي جاردن", address: "المرج", phone: "1167890128" },
  { name: "أحمد عصام", shopName: "ليتل جاردن", address: "عين شمس", phone: "1078901239" },
  { name: "إسراء محمد", shopName: "بيبي بارك", address: "الزيتون", phone: "1189012350" },
  { name: "محمد وليد", shopName: "كيدز بارك", address: "الساحل", phone: "1090123461" },
  { name: "دعاء أحمد", shopName: "بيبي فيلد", address: "الشرابية", phone: "1101234572" },
  { name: "أحمد طه", shopName: "ليتل فيلد", address: "الأميرية", phone: "1012345684" },
  { name: "نجلاء محمد", shopName: "بيبي ميدو", address: "شبرا", phone: "1123456785" },
  { name: "محمد أحمد", shopName: "كيدز ميدو", address: "روض الفرج", phone: "1034567896" },
  { name: "سناء علي", shopName: "بيبي هيل", address: "الشرابية", phone: "1145678907" },
  { name: "أحمد محمد", shopName: "ليتل هيل", address: "الزاوية الحمراء", phone: "1056789018" },
  { name: "وفاء أحمد", shopName: "بيبي فالي", address: "حدائق القبة", phone: "1167890129" },
  { name: "محمد سعيد", shopName: "كيدز فالي", address: "الوايلي", phone: "1078901240" },
  { name: "هبة محمد", shopName: "بيبي ماونتن", address: "الحلمية", phone: "1189012351" },
  { name: "أحمد علاء", shopName: "ليتل ماونتن", address: "السيدة زينب", phone: "1090123462" },
  { name: "مها علي", shopName: "بيبي بيتش", address: "الخليفة", phone: "1101234573" },
  { name: "أحمد رفعت", shopName: "ليتل بيتش", address: "مصر القديمة", phone: "1012345685" },
  { name: "سميرة محمد", shopName: "بيبي آيلاند", address: "الفسطاط", phone: "1123456786" },
  { name: "محمد فادي", shopName: "كيدز آيلاند", address: "عابدين", phone: "1034567897" },
  { name: "كريمة أحمد", shopName: "بيبي كوست", address: "الأزبكية", phone: "1145678908" },
  { name: "أحمد ماجد", shopName: "ليتل كوست", address: "الموسكي", phone: "1056789019" },
  { name: "فايزة محمد", shopName: "بيبي شور", address: "الجمالية", phone: "1167890130" },
  { name: "محمد نادر", shopName: "كيدز شور", address: "باب الشعرية", phone: "1078901241" },
  { name: "عبير علي", shopName: "بيبي باي", address: "الدرب الأحمر", phone: "1189012352" },
  { name: "أحمد هشام", shopName: "ليتل باي", address: "منشأة ناصر", phone: "1090123463" },
  { name: "زينب محمد", shopName: "بيبي هاربر", address: "الزبالين", phone: "1101234574" },
  { name: "محمد خالد", shopName: "كيدز هاربر", address: "عزبة النخل", phone: "1012345686" },
  { name: "أسماء أحمد", shopName: "بيبي بورت", address: "المطرية", phone: "1123456787" },
  { name: "أحمد جمعة", shopName: "ليتل بورت", address: "الزاوية", phone: "1034567898" },
  { name: "نادية علي", shopName: "بيبي دوك", address: "الخصوص", phone: "1145678909" },
  { name: "محمد صلاح", shopName: "كيدز دوك", address: "شبرا الخيمة", phone: "1056789020" },
  { name: "سعاد محمد", shopName: "بيبي مارينا", address: "القناطر الخيرية", phone: "1167890131" },
  { name: "أحمد توفيق", shopName: "ليتل مارينا", address: "قليوب", phone: "1078901242" },
  { name: "فريدة أحمد", shopName: "بيبي يخت", address: "طوخ", phone: "1189012353" },
  { name: "محمد عماد", shopName: "كيدز يخت", address: "كفر شكر", phone: "1090123464" },
  { name: "حنان محمد", shopName: "بيبي بوت", address: "بنها", phone: "1101234575" },
  { name: "أحمد زياد", shopName: "ليتل بوت", address: "قها", phone: "1012345687" },
  { name: "سامية علي", shopName: "بيبي شيب", address: "شبين القناطر", phone: "1123456788" },
  { name: "أحمد بسام", shopName: "ليتل شيب", address: "الخانكة", phone: "1034567899" },
  { name: "نعمة محمد", shopName: "بيبي كروز", address: "العبور", phone: "1145678910" },
  { name: "أحمد فيصل", shopName: "ليتل كروز", address: "الخانكة", phone: "1056789021" },
  { name: "رقية أحمد", shopName: "بيبي سيل", address: "شبرا الخيمة", phone: "1167890132" },
  { name: "محمد غسان", shopName: "كيدز سيل", address: "القناطر", phone: "1078901243" },
  { name: "خديجة محمد", shopName: "بيبي ويف", address: "بنها", phone: "1189012354" },
  { name: "أحمد لؤي", shopName: "ليتل ويف", address: "طوخ", phone: "1090123465" },
  { name: "عائشة علي", shopName: "بيبي تايد", address: "كفر شكر", phone: "1101234576" },
  { name: "أحمد معاذ", shopName: "ليتل تايد", address: "قها", phone: "1012345688" },
  { name: "حفصة محمد", shopName: "بيبي فلو", address: "شبين القناطر", phone: "1123456789" },
  { name: "Alaa Ahmed younis", shopName: "زيزي وبطوط", address: "العاشر من رمضان", phone: "1017707188" },
  { name: "عمرو", shopName: "كوين حلوان", address: "شارع رياض", phone: "1229792040" },
  { name: "محمد الهادي", shopName: "محل الهادي", address: "اسيوط مركز ساحل سليم", phone: "1274032810" },
  { name: "سمر جادالله", shopName: "سمر جادالله", address: "دمنهور ارض ادمون", phone: "1010555273" },
  { name: "بوي اند جيرل", shopName: "بوي", address: "طنطا", phone: "1091534618" },
  { name: "ياسمين ممدوح", shopName: "محل بنات في بنات", address: "العاشر من رمضان", phone: "1027997377" },
  { name: "محمد غزال", shopName: "غزال كيدز", address: "شبين الكوم منوفية", phone: "100038088" },
  { name: "احمد ابراهيم", shopName: "بوتيك", address: "الواسطى بني سويف", phone: "1153780262" },
  { name: "رباب محمد", shopName: "اليس كيدز", address: "اسيوط شارع النميس", phone: "1060424210" },
  { name: "Magdy elsayed", shopName: "X large", address: "ههيا شرقيه", phone: "1221310321" },
  { name: "محمد وحيد", shopName: "وحيد منوف", address: "المنوفيه منوف ش الجيش", phone: "1000256097" },
  { name: "محمد صبحي", shopName: "براندس كيدك", address: "البحيره كوم حماده", phone: "1016557515" },
  { name: "شيماء السيد", shopName: "شيماء سيد", address: "الشرقيه مشتول السوق", phone: "1017279449" },
  { name: "احمد خالد محمود", shopName: "بيو بيبي", address: "التل الكبير الإسماعيلية", phone: "1116024760" },
  { name: "احمد جاب الله", shopName: "كيدز ايلاند", address: "الفيوم", phone: "1004746474" },
  {
    name: "عبدالله عماد",
    shopName: "Cutebaby",
    address: "4شارع عبدالرازق السنهوري متفرع من عباس العقاد مدينة نصر",
    phone: "1025200546",
  },
  { name: "عمر جمال", shopName: "توينز كيدز", address: "طوخ قليوبيه", phone: "1204000357" },
  { name: "علي راضي", shopName: "سلام للنونو", address: "كفر الدوار", phone: "1227210107" },
  { name: "آية اشرف", shopName: "كيدز ستور", address: "الباجور المنوفيه", phone: "1061594227" },
  { name: "احمد شهاب", shopName: "بامبينو كفر الشيخ", address: "كفر الشيخ", phone: "1002025514" },
  { name: "محمد ناجي", shopName: "بيميو كيدز", address: "المنصوره شارع الترعه", phone: "1065100011" },
  { name: "اسلام الطباخ", shopName: "زين ستور", address: "أشمون منوفيه", phone: "1021509303" },
  { name: "شبر ونص", shopName: "شبر ونص", address: "اسيوط القوسيه", phone: "1283296896" },
  { name: "هبة جمال", shopName: "وندرلاند", address: "حدائق حلوان القاهرة", phone: "1095453144" },
  { name: "اماني عثمان", shopName: "مامي اند مي", address: "اسيوط مركز ابنوب", phone: "1104752498" },
  { name: "أمير يسري", shopName: "مارشميلو", address: "المنيا ابوقرقاص", phone: "1288676787" },
  { name: "ببك", shopName: "ببك المنيا", address: "ملوي المنيا", phone: "1014499249" },
  { name: "دعاء عبدالرحيم", shopName: "ميكسات", address: "الشرقيه", phone: "1014875785" },
  { name: "Ahmed mahmoud", shopName: "Dokkan istanbul", address: "15 may city - helwan", phone: "1099122499" },
  { name: "منال جمال", shopName: "محل كركر", address: "المنيا", phone: "1229712232" },
  { name: "أحمد المرسى", shopName: "نينجا", address: "توت عنخ امون بجوار مستشفى أبو ريه", phone: "1000349492" },
  { name: "اسامه حبيب", shopName: "ركن البيبي", address: "بلبيس الشرقيه شارع الجمعيه", phone: "1022150374" },
  { name: "محمود", shopName: "لا بيبي", address: "البحيره", phone: "1000286165" },
  { name: "ايه صلاح", shopName: "ليتل ستار", address: "الزقازيق ش العشام", phone: "1112348825" },
  { name: "معاذ سليمان", shopName: "محلات معاذ", address: "المنوفية بركةالسبع", phone: "1206941920" },
  { name: "عبدالرحمن", shopName: "بومبا كيدز", address: "الاقصر", phone: "1006887484" },
  { name: "Olamahmoud", shopName: "Loka", address: "حدائق الاهرام", phone: "1028905511" },
  { name: "محمد فتحى", shopName: "جوى", address: "طوخ القليوبية", phone: "1270709913" },
  { name: "رودي", shopName: "رودي بنها", address: "بنها شارع عطا", phone: "1287560791" },
  { name: "حالنا نونو", shopName: "جالنا نونو", address: "فيصل", phone: "1150006939" },
  { name: "Sally Salama", shopName: "Kitty kids", address: "كفر الشيخ مركز بيلا", phone: "1014449114" },
  { name: "بيست كيدز", shopName: "بيست كيدز", address: "اسكندريه 23فوزي معتز سموحه", phone: "1276636443" },
  { name: "احمد قاسم", shopName: "كيدز هاوس", address: "اسكندريه", phone: "1007598600" },
  { name: "محمد رجب", shopName: "بامبينو فيصل", address: "شارع العشرين فيصل", phone: "1148825514" },
  { name: "بيتر مجدي", shopName: "لولي", address: "العبور", phone: "1206086250" },
  { name: "ندي عادل", shopName: "لولي ماركت كيدز", address: "الغربيه طنطا", phone: "1002426268" },
  { name: "خالد الشريف", shopName: "كيدز زون الفيوم", address: "الفيوم/لطف الله/برج الصالح", phone: "1005522303" },
  { name: "احمد", shopName: "ستار كيدز", address: "الاسماعيليه", phone: "1273333008" },
  { name: "أيمن السعدني", shopName: "زياد ستور", address: "العياط", phone: "1145535506" },
  {
    name: "محمد محمد الغنيمى",
    shopName: "نيمو",
    address: "مدينه العبور سنتر العبور دور اول علوي",
    phone: "1207507606",
  },
  { name: "حسن", shopName: "محل تويتي", address: "مرسي مطروح خلف مسجد الفاتح", phone: "1090801133" },
  { name: "اكرامى رشاد", shopName: "كتاكيت", address: "الغربية السنطة", phone: "1206500529" },
  { name: "احمد الوكيل", shopName: "طيور الجنة", address: "الشهداء المنوفية", phone: "1001127377" },
  { name: "وائل وهدان", shopName: "اطفالنا", address: "المنوفيه", phone: "201005260045" },
  { name: "ثابت السعدي", shopName: "الورده الراقيه", address: "القاهره", phone: "1288277711" },
  { name: "السيد الدمراوي", shopName: "ورد ستور", address: "دمرو المحله الكبرى الغربيه", phone: "1003712351" },
  { name: "محمد ونيس", shopName: "كيدز اوسيم", address: "الجيزه", phone: "1002300835" },
  { name: "احمد", shopName: "محل شنشن", address: "دمياط الصياد بلازا", phone: "1000227785" },
  { name: "دينا السعيد", shopName: "كيدز شوب", address: "دمنهور الكوبري العلوي", phone: "1021590990" },
  { name: "محمد معتز", shopName: "سنتر الدار", address: "شبين الكوم منوفية", phone: "1093710351" },
  { name: "اسلام مجدي", shopName: "لوجو كيدز", address: "محافظة قنا", phone: "1098050062" },
  { name: "الاء محمد", shopName: "بيبي فاشون", address: "القصير البحر الاحمر", phone: "1097766176" },
  { name: "عبدالله قاسم", shopName: "ضي القمر", address: "ادكو اسكندريه", phone: "1028838465" },
  { name: "بارني", shopName: "Barny", address: "طنطا", phone: "201023024015" },
  { name: "مصطفى البلاسي", shopName: "بيبي كير", address: "منيا القمح - الشرقية", phone: "1060101018" },
  { name: "لينا يحي", shopName: "Up and up", address: "الرحاب مول ٢", phone: "1129000876" },
  { name: "محمد كمال", shopName: "Online bubbles", address: "المعادي تقسيم الاسلكي", phone: "1126948375" },
  { name: "احمد سمير", shopName: "توب شوب", address: "دكرنس", phone: "1000845538" },
  { name: "Khaled", shopName: "Kidia", address: "اسكندريه", phone: "1285405905" },
  { name: "مازن محمود", shopName: "Just brand", address: "دمياط شارع نافع", phone: "1020106700" },
  { name: "جورج ميخائيل", shopName: "لولي بوب المنيا", address: "المنيا شارع عدلي يكن", phone: "1281288208" },
  { name: "بامبينو", shopName: "بامبينو الاقصر", address: "الاقصر شارع الطيب", phone: "1221045933" },
  { name: "منه مصطفى", shopName: "لايف كير", address: "بورسعيد ارض العزب ش النصر والدقهليه", phone: "1060255200" },
  { name: "هانى عزالدين", shopName: "كيدزى", address: "الاسكندريه", phone: "1013510142" },
  { name: "اسلام محمد", shopName: "ستار كيدس", address: "شركة شوكت", phone: "213540014724" },
  { name: "عبدالرحمن محمد", shopName: "ملائكه الرحمه", address: "اسوان", phone: "1111167898" },
  { name: "Mohamed Adel abdelhamid", shopName: "Lolo kids", address: "El saff Giza", phone: "1028716464" },
  { name: "عدي", shopName: "بوابه النيل", address: "فلسطين", phone: "972586722962" },
  { name: "حنان", shopName: "سكريم كيدز", address: "الف مسكن", phone: "1005697545" },
  { name: "هايدي ماهر", shopName: "بلوبينك", address: "سيتي سكيب مول المنيا الجديدة", phone: "120838728" },
  { name: "محمود عبد المنعم", shopName: "يتربى فى عزك", address: "كفر الدوار", phone: "1223283191" },
  { name: "Mohamed hassan", shopName: "Plantos store", address: "Alexandria السيوف شماعة", phone: "1287296026" },
  { name: "شيماء ابو زيد", shopName: "فانيلا", address: "ميت غمر", phone: "1112570511" },
  { name: "مكتب اسامه عزيز", shopName: "Dragon مينا جمال", address: "وسط البلد", phone: "1274242477" },
  { name: "شريف فكري", shopName: "فلامنكو", address: "بنها", phone: "201005614440" },
  { name: "سيفورا", shopName: "سيفورا", address: "امبابه", phone: "1093979300" },
  { name: "زينب فرج", shopName: "دنيا الاطفال", address: "القناطر الخيريه", phone: "1122911267" },
  { name: "سندريلا المنصوره", shopName: "سندريلا", address: "المنصوره", phone: "1020060039" },
  { name: "متاريك", shopName: "متاريك", address: "دمياط", phone: "1010051265" },
  { name: "بلو بي", shopName: "نانسي بلو بي", address: "المنصوره", phone: "1023834805" },
  { name: "بلال عادل", shopName: "بومبا وميمونة", address: "الزقازيق", phone: "1140177229" },
  { name: "مكتب ديزني", shopName: "سالي سعد", address: "شربين المنصوره", phone: "107589842" },
  { name: "نيروز", shopName: "ادم استور", address: "اكتوبر الحي الاول فآملي مول", phone: "201004675099" },
  { name: "محمد طاهر", shopName: "الحرمين", address: "ميت غمر دقهليه", phone: "1112570511" },
  { name: "السباخي", shopName: "السباخي", address: "البحيره ايتاي البارود", phone: "201060203960" },
  { name: "خالد", shopName: "الجزائر", address: "الجزائر", phone: "213550152068" },
  { name: "بوي اند جيريل", shopName: "محمود", address: "المنصوره", phone: "1002671347" },
  { name: "عبدالرحمن ناصر", shopName: "N Shop", address: "المنصوره - شارع احمد ماهر", phone: "1009761008" },
  { name: "ام كريم", shopName: "كوكي ومالك", address: "المرج", phone: "1159524367" },
  { name: "كمال فتحي", shopName: "بيبي كيمو", address: "إمبابة", phone: "1113134330" },
  { name: "احمد شوقى", shopName: "ملايكه", address: "الشهداء المنوفيه امام مسجد سيدى شبل", phone: "1000349492" },
  { name: "عبدالعزيز الحداد", shopName: "شيك كيدز", address: "بركة السبع المنوفيه", phone: "1001105426" },
  { name: "محمد سعد", shopName: "فرصه", address: "الزقازيق", phone: "1017001155" },
  { name: "ابراهيم حلمي", shopName: "بابلز", address: "اكتوبر", phone: "1096419747" },
  { name: "سالى سامح", shopName: "الزهراء", address: "ابراهيم سلامه الاسماعيليه", phone: "1279970144" },
  { name: "احمد محروس", shopName: "كيتي", address: "ادكو", phone: "1207163889" },
  { name: "محمد سلطان", shopName: "كيزو", address: "منوف المنوفيه", phone: "1000094497" },
  { name: "مصطفى", shopName: "لعب عيال", address: "الاسماعيليه", phone: "1150393635" },
  {
    name: "محمود جمال عبدالمولي",
    shopName: "سنتر اليسر",
    address: "البحيره مدينه النوباريه الجديده",
    phone: "1004470660",
  },
  { name: "محمود دياب", shopName: "تفاحه كيدز", address: "329ش بور سعيد السيده زينب القاهره", phone: "1113999777" },
  {
    name: "محمد ابراهيم الدسوقي",
    shopName: "مول العائلة",
    address: "الاسكندرية العامرية الناصرية القديمة",
    phone: "1227595322",
  },
  { name: "البخارى", shopName: "البخارى", address: "٣٣ شارع الجمهورية المنصورة", phone: "1004880730" },
  { name: "عبد المسيح", shopName: "نيو بيبى", address: "جراند مول المعادى", phone: "1223690309" },
  { name: "ابوالحسن", shopName: "محمود ابو الحسن", address: "السيده زينب", phone: "1006707813" },
  { name: "احمد فرج", shopName: "مول الحبيب", address: "قنا", phone: "1271875337" },
  { name: "محمد صادق", shopName: "بامبينو", address: "الاسماعليه", phone: "1200766332" },
  { name: "ميلاد سمير", shopName: "لالا لاند", address: "عين شمس القاهره", phone: "1211892269" },
  {
    name: "الحج محمد عبد الهادي",
    shopName: "احمد عبد الهادي",
    address: "المنصوره شارع السكه الجديده",
    phone: "1002715559",
  },
  { name: "كيرلس وهبه", shopName: "كوكو واو", address: "التجمع الخامس", phone: "1127744343" },
  { name: "دكتوره حفصه ابراهيم", shopName: "د بيبي", address: "القناطر الخيريه سيتي مول بوابه 2", phone: "1066067724" },
  { name: "احمد خليل", shopName: "بيبي شوب", address: "اوسيم الجيزه", phone: "1129794935" },
]

const normalizePhoneNumber = (phone: string): string => {
  const digits = phone.replace(/\D/g, "")

  // Handle different Egyptian phone number formats
  if (digits.startsWith("201")) {
    return digits.substring(2) // Remove country code 20 and leading 1
  } else if (digits.startsWith("20")) {
    return digits.substring(2) // Remove country code 20
  } else if (digits.startsWith("01")) {
    return digits.substring(1) // Remove leading 0
  } else if (digits.startsWith("1") && digits.length === 10) {
    return digits // Already in correct format
  } else if (digits.length === 11 && digits.startsWith("01")) {
    return digits.substring(1) // Remove leading 0 from 11-digit number
  }
  return digits
}

export function CheckoutForm({ cart, onOrderComplete, onBack }: CheckoutFormProps) {
  const [formData, setFormData] = useState<OrderData>({
    customerName: "",
    shopName: "",
    phoneNumber: "",
    address: "",
    deliveryDate: "",
    shippingCompany: "",
    depositMethod: "",
    depositAmount: 0,
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<OrderData>>({})
  const [showOldCustomers, setShowOldCustomers] = useState(false)
  const [customerSearch, setCustomerSearch] = useState("")
  const [isOldCustomer, setIsOldCustomer] = useState(false)

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const totalAfterDeposit = subtotal - formData.depositAmount

  const validateForm = (): boolean => {
    const newErrors: Partial<OrderData> = {}

    if (!formData.customerName.trim()) newErrors.customerName = "الاسم مطلوب"
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = "رقم الهاتف مطلوب"
    if (!formData.address.trim()) newErrors.address = "العنوان مطلوب"
    if (!formData.deliveryDate) newErrors.deliveryDate = "تاريخ التسليم مطلوب"
    if (!formData.depositMethod) newErrors.depositMethod = "طريقة الدفعة المقدمة مطلوبة"
    if (formData.depositAmount < 0) newErrors.depositAmount = "مبلغ الدفعة المقدمة لا يمكن أن يكون سالباً"
    if (formData.depositAmount > subtotal)
      newErrors.depositAmount = "مبلغ الدفعة المقدمة لا يمكن أن يكون أكبر من المجموع"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
      const supabase = createClient()

      const normalizedPhone = normalizePhoneNumber(formData.phoneNumber)

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_name: formData.customerName,
          shop_name: formData.shopName || null,
          phone_number: normalizedPhone,
          address: formData.address,
          delivery_date: formData.deliveryDate,
          shipping_company: formData.shippingCompany || null,
          deposit_method: formData.depositMethod,
          deposit_amount: formData.depositAmount,
          subtotal: subtotal,
          total_after_deposit: totalAfterDeposit,
          status: "pending",
          is_old_customer: isOldCustomer,
        })
        .select()
        .single()

      if (orderError) throw orderError

      const orderItems = cart.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        product_code: item.code,
        product_name: item.name,
        product_price: item.price,
        quantity: item.quantity,
        line_total: item.price * item.quantity,
      }))

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

      if (itemsError) throw itemsError

      onOrderComplete(order.id)
    } catch (error) {
      console.error("Order submission error:", error)
      alert("حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى.")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof OrderData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleOldCustomerSelect = (customer: (typeof existingCustomers)[0]) => {
    setFormData((prev) => ({
      ...prev,
      customerName: customer.name,
      shopName: customer.shopName,
      phoneNumber: customer.phone,
      address: customer.address,
    }))
    setIsOldCustomer(true)
    setShowOldCustomers(false)
    setCustomerSearch("")
  }

  const filteredCustomers = existingCustomers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      customer.shopName.toLowerCase().includes(customerSearch.toLowerCase()) ||
      normalizePhoneNumber(customer.phone).includes(normalizePhoneNumber(customerSearch)) ||
      customer.phone.includes(customerSearch) ||
      customer.address.toLowerCase().includes(customerSearch.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right">ملخص الطلب</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span className="text-[var(--color-babyland-blue)] font-medium">{item.price * item.quantity} جنيه</span>
                <span>
                  {item.name} × {item.quantity}
                </span>
              </div>
            ))}
            <div className="border-t pt-2 mt-4">
              <div className="flex justify-between items-center font-semibold">
                <span className="text-[var(--color-babyland-blue)]">{subtotal} جنيه</span>
                <span>المجموع الفرعي:</span>
              </div>
              {formData.depositAmount > 0 && (
                <div className="flex justify-between items-center text-sm text-[var(--color-babyland-pink)]">
                  <span>-{formData.depositAmount} جنيه</span>
                  <span>الدفعة المقدمة:</span>
                </div>
              )}
              <div className="flex justify-between items-center text-lg font-bold border-t pt-2 mt-2">
                <span className="text-[var(--color-babyland-blue)]">{totalAfterDeposit} جنيه</span>
                <span>المجموع النهائي:</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Checkout Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right">بيانات الطلب</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Customer Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName" className="text-right flex items-center gap-2">
                  <User className="h-4 w-4" />
                  اسم العميل *
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => handleInputChange("customerName", e.target.value)}
                    className="text-right flex-1"
                    placeholder="أدخل اسم العميل"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowOldCustomers(!showOldCustomers)}
                    className="bg-[var(--color-babyland-light-blue)] hover:bg-[var(--color-babyland-blue)] hover:text-white"
                  >
                    <Users className="h-4 w-4" />
                    عميل قديم
                  </Button>
                </div>
                {errors.customerName && <p className="text-sm text-destructive text-right">{errors.customerName}</p>}
                {showOldCustomers && (
                  <Card className="mt-2 max-h-60 overflow-y-auto">
                    <CardContent className="p-3">
                      <Input
                        placeholder="البحث في العملاء القدامى..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        className="text-right mb-3"
                      />
                      <div className="space-y-2">
                        {filteredCustomers.map((customer, index) => (
                          <div
                            key={index}
                            onClick={() => handleOldCustomerSelect(customer)}
                            className="p-3 border rounded-lg cursor-pointer hover:bg-[var(--color-babyland-light-blue)] transition-colors"
                          >
                            <div className="text-right">
                              <p className="font-medium text-[var(--color-babyland-blue)]">{customer.name}</p>
                              <p className="text-sm text-muted-foreground">{customer.shopName}</p>
                              <p className="text-sm text-muted-foreground">{customer.address}</p>
                              <p className="text-sm text-muted-foreground" dir="ltr">
                                {customer.phone}
                              </p>
                            </div>
                          </div>
                        ))}
                        {filteredCustomers.length === 0 && (
                          <p className="text-center text-muted-foreground py-4">لا توجد نتائج</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopName" className="text-right">
                  اسم المحل (اختياري)
                </Label>
                <Input
                  id="shopName"
                  value={formData.shopName}
                  onChange={(e) => handleInputChange("shopName", e.target.value)}
                  className="text-right"
                  placeholder="أدخل اسم المحل"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-right flex items-center gap-2">
                <Phone className="h-4 w-4" />
                رقم الهاتف *
              </Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                className="text-right"
                placeholder="01xxxxxxxxx أو 20xxxxxxxxx أو 1xxxxxxxxx"
                dir="ltr"
              />
              {errors.phoneNumber && <p className="text-sm text-destructive text-right">{errors.phoneNumber}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-right flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                العنوان *
              </Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className="text-right"
                placeholder="أدخل العنوان التفصيلي"
                rows={3}
              />
              {errors.address && <p className="text-sm text-destructive text-right">{errors.address}</p>}
            </div>

            {/* Delivery Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deliveryDate" className="text-right flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  تاريخ التسليم *
                </Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  value={formData.deliveryDate}
                  onChange={(e) => handleInputChange("deliveryDate", e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
                {errors.deliveryDate && <p className="text-sm text-destructive text-right">{errors.deliveryDate}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingCompany" className="text-right flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  شركة الشحن (اختياري)
                </Label>
                <Input
                  id="shippingCompany"
                  value={formData.shippingCompany}
                  onChange={(e) => handleInputChange("shippingCompany", e.target.value)}
                  className="text-right"
                  placeholder="أدخل اسم شركة الشحن"
                />
              </div>
            </div>

            {/* Payment Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-right flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  طريقة الدفعة المقدمة *
                </Label>
                <Select
                  value={formData.depositMethod}
                  onValueChange={(value) => handleInputChange("depositMethod", value)}
                >
                  <SelectTrigger className="text-right">
                    <SelectValue placeholder="اختر طريقة الدفع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">كاش</SelectItem>
                    <SelectItem value="InstaPay">إنستا باي</SelectItem>
                    <SelectItem value="Vodafone Cash">فودافون كاش</SelectItem>
                  </SelectContent>
                </Select>
                {errors.depositMethod && <p className="text-sm text-destructive text-right">{errors.depositMethod}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="depositAmount" className="text-right">
                  مبلغ الدفعة المقدمة (جنيه)
                </Label>
                <Input
                  id="depositAmount"
                  type="number"
                  min="0"
                  max={subtotal}
                  value={formData.depositAmount}
                  onChange={(e) => handleInputChange("depositAmount", Number.parseFloat(e.target.value) || 0)}
                  className="text-right"
                  placeholder="0"
                />
                {errors.depositAmount && <p className="text-sm text-destructive text-right">{errors.depositAmount}</p>}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent">
                العودة للسلة
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[var(--color-babyland-pink)] hover:bg-[var(--color-babyland-pink)]/90"
              >
                {loading ? "جاري الإرسال..." : "تأكيد الطلب"}
                <ArrowRight className="h-4 w-4 mr-2" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
