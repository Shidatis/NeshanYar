/**
 * DesignVectorFonts — moved verbatim from designs.js (designs-vector-fonts.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            forEachGlyph,
            measureGlyphRunWidth,
            otPathToD,
            splitGlyphContours,
            toVisualRtlRunWithColors,
            weldPathData,
        } = editor;

        const FONT_URLS = {
            Vazir: "/lib/vazir-font/dist/Vazir-Regular.ttf",
            Vazirmatn: "/lib/vazirmatn/fonts/ttf/Vazirmatn-Regular.ttf",
            Samim: "/lib/samim-font/Samim.ttf",
            Sahel: "/lib/sahel-font/Sahel.ttf",
            Tanha: "/lib/tanha-font/Tanha.ttf",
            Titr: "/lib/persian-fonts/BTitrBd.ttf",
            Yekan: "/lib/persian-fonts/BYekan.ttf",
            Rokh: "/lib/persian-fonts/Rokh-Regular.ttf",
            Nastaliq: "/lib/persian-fonts/IranNastaliq-v304-Regular.ttf",
            Kalameh: "/lib/persian-fonts/Kalameh-Regular.ttf",
            Pinar: "/lib/persian-fonts/Pinar-Regular.ttf",
            Morabba: "/lib/persian-fonts/Morabba-Regular.ttf",
            Esfahan: "/lib/persian-fonts/DimaEsfahan.ttf",
            Classic: "/lib/persian-fonts/Dima-Classic-Medium.ttf",
            Farnaz: "/lib/persian-fonts/BFarnaz.ttf",
            Zemestan: "/lib/persian-fonts/Zemestan.ttf",
            Luxury: "/lib/persian-fonts/IR-Luxury.ttf",
            // Internal family names (name table) used by the font picker; short keys above stay for old designs.
            "B Titr": "/lib/persian-fonts/BTitrBd.ttf",
            "B Yekan": "/lib/persian-fonts/BYekan.ttf",
            "IranNastaliq 3.04": "/lib/persian-fonts/IranNastaliq-v304-Regular.ttf",
            "Dima Esfahan": "/lib/persian-fonts/DimaEsfahan.ttf",
            "Dima Classic": "/lib/persian-fonts/Dima-Classic-Medium.ttf",
            "B Farnaz": "/lib/persian-fonts/BFarnaz.ttf",
            "IR Luxury": "/lib/persian-fonts/IR-Luxury.ttf",
            // B-series main faces
            "B Arabic Style": "/lib/persian-fonts/BArabics.ttf",
            "B Arash": "/lib/persian-fonts/BArash.ttf",
            "B Aria": "/lib/persian-fonts/BAria.ttf",
            "B Arshia": "/lib/persian-fonts/BArshia.ttf",
            "B Aseman": "/lib/persian-fonts/B Aseman.ttf",
            "B Badkonak": "/lib/persian-fonts/BBadkonk.ttf",
            "B Badr": "/lib/persian-fonts/BBadr.ttf",
            "B Bardiya": "/lib/persian-fonts/B Bardiya Regular.ttf",
            "B Cheshmeh": "/lib/persian-fonts/BChshmeh.ttf",
            "B Compset": "/lib/persian-fonts/BCompset.ttf",
            "B Davat": "/lib/persian-fonts/BDavat.ttf",
            "B Elham": "/lib/persian-fonts/BElham.ttf",
            "B Fantezy": "/lib/persian-fonts/B Fantezy.ttf",
            "B Ferdosi": "/lib/persian-fonts/BFerdosi.ttf",
            "B Haleh": "/lib/persian-fonts/BHaleh.ttf",
            "B Homa": "/lib/persian-fonts/B Homa.ttf",
            "B Jadid": "/lib/persian-fonts/BJADIDBD.TTF",
            "B Jalal": "/lib/persian-fonts/BJalal.ttf",
            "B Johar": "/lib/persian-fonts/BJohar.ttf",
            "B Kamran": "/lib/persian-fonts/BKamran.ttf",
            "B Kaveh": "/lib/persian-fonts/BKaveh.ttf",
            "B Koodak": "/lib/persian-fonts/BKoodkBd.ttf",
            "B Kourosh": "/lib/persian-fonts/BKourosh.ttf",
            "B Lotus": "/lib/persian-fonts/BLotus.ttf",
            "B Mahsa": "/lib/persian-fonts/BMahsa.ttf",
            "B Majid Shadow": "/lib/persian-fonts/BMajidSh.ttf",
            "B Masjed": "/lib/persian-fonts/BMasjed.ttf",
            "B Medad": "/lib/persian-fonts/BMedad.ttf",
            "B Mitra": "/lib/persian-fonts/BMitra.ttf",
            "B Moj": "/lib/persian-fonts/BMoj.ttf",
            "B Morvarid": "/lib/persian-fonts/BMorvard.ttf",
            "B Narenj": "/lib/persian-fonts/B Narenj Regular.ttf",
            "B Narm": "/lib/persian-fonts/BNarm.ttf",
            "B Nasim": "/lib/persian-fonts/BNasimBd.ttf",
            "B Nazanin": "/lib/persian-fonts/BNazanin.ttf",
            "B Paatch": "/lib/persian-fonts/BPaatch.ttf",
            "B Persian Gulf": "/lib/persian-fonts/B PERSIAN GULF.TTF",
            "B Roya": "/lib/persian-fonts/BRoya.ttf",
            "B Sahra": "/lib/persian-fonts/BSahra.ttf",
            "B Salam": "/lib/persian-fonts/B Salam Regular.ttf",
            "B Siavash": "/lib/persian-fonts/BSiavash.ttf",
            "B Sina": "/lib/persian-fonts/BSINABD.TTF",
            "B Sooreh": "/lib/persian-fonts/BSooreh.ttf",
            "B Sorkhpust": "/lib/persian-fonts/BSorkhpu.ttf",
            "B Tabassom": "/lib/persian-fonts/BTabssom.ttf",
            "B Tanab": "/lib/persian-fonts/BTanab.ttf",
            "B Tawfig Outline": "/lib/persian-fonts/BTawfigO.ttf",
            "B Tir": "/lib/persian-fonts/BTir.ttf",
            "B Traffic": "/lib/persian-fonts/BTraffic.ttf",
            "B Vahid": "/lib/persian-fonts/BVahidBd.ttf",
            "B Vosta": "/lib/persian-fonts/BVosta.ttf",
            "B Yagut": "/lib/persian-fonts/BYagut.ttf",
            "B Yas": "/lib/persian-fonts/BYas.ttf",
            "B Yekan+": "/lib/persian-fonts/BYekan+.ttf",
            "B Zar": "/lib/persian-fonts/BZar.ttf",
            "B Ziba": "/lib/persian-fonts/BZiba.ttf",
            // MJ (Mj_*) main faces
            "Mj_Abasan": "/lib/persian-fonts/mj/Mj_Abasan.ttf",
            "Mj_Abdoullah": "/lib/persian-fonts/mj/Mj_Abdoullah.ttf",
            "Mj_Adell": "/lib/persian-fonts/mj/Mj_Adell.ttf",
            "Mj_Advertising Medium": "/lib/persian-fonts/mj/Mj_Advertising Medium.ttf",
            "Mj_Afaaq": "/lib/persian-fonts/mj/Mj_Afaaq.ttf",
            "Mj_Afrigha": "/lib/persian-fonts/mj/Mj_Afrigha.ttf",
            "Mj_Afsoon": "/lib/persian-fonts/mj/Mj_Afsoon.ttf",
            "Mj_Akbar": "/lib/persian-fonts/mj/Mj_Akbar.ttf",
            "Mj_Alex": "/lib/persian-fonts/mj/Mj_Alex.ttf",
            "Mj_Alphabet": "/lib/persian-fonts/mj/Mj_Alphabet.ttf",
            "Mj_Aman": "/lib/persian-fonts/mj/Mj_Aman.ttf",
            "Mj_AMina": "/lib/persian-fonts/mj/Mj_AMina Regular.ttf",
            "Mj_Annab": "/lib/persian-fonts/mj/Mj_Annab.ttf",
            "Mj_Anoosh": "/lib/persian-fonts/mj/Mj_Anoosh.ttf",
            "Mj_Aramco Bold": "/lib/persian-fonts/mj/Mj_Aramco Bold.ttf",
            "Mj_Aref": "/lib/persian-fonts/mj/Mj_Aref.ttf",
            "Mj_AridiKoufi": "/lib/persian-fonts/mj/Mj_AridiKoufi.ttf",
            "Mj_AridiNaskh Plain": "/lib/persian-fonts/mj/Mj_AridiNaskh Plain.ttf",
            "Mj_Art": "/lib/persian-fonts/mj/Mj_Art Bold.ttf",
            "Mj_Ashgar": "/lib/persian-fonts/mj/Mj_Ashgar.ttf",
            "Mj_Asifa Bold": "/lib/persian-fonts/mj/Mj_Asifa Bold.ttf",
            "Mj_AUres": "/lib/persian-fonts/mj/Mj_AUres.ttf",
            "Mj_Badr Point": "/lib/persian-fonts/mj/Mj_Badr Point.ttf",
            "Mj_Bamshad": "/lib/persian-fonts/mj/Mj_Bamshad.ttf",
            "Mj_Barik": "/lib/persian-fonts/mj/Mj_Barik.ttf",
            "Mj_Baseet": "/lib/persian-fonts/mj/Mj_Baseet.ttf",
            "Mj_Bassam": "/lib/persian-fonts/mj/Mj_Bassam.ttf",
            "Mj_Beirut": "/lib/persian-fonts/mj/Mj_Beirut.ttf",
            "Mj_Bist": "/lib/persian-fonts/mj/Mj_Bist.ttf",
            "Mj_Bita": "/lib/persian-fonts/mj/Mj_Bita.ttf",
            "Mj_Black": "/lib/persian-fonts/mj/Mj_Black.ttf",
            "Mj_Bold": "/lib/persian-fonts/mj/Mj_Bold.ttf",
            "Mj_Bomba": "/lib/persian-fonts/mj/Mj_Bomba.ttf",
            "Mj_Box": "/lib/persian-fonts/mj/Mj_Box.ttf",
            "Mj_Cairo": "/lib/persian-fonts/mj/Mj_Cairo.ttf",
            "Mj_Calligraph": "/lib/persian-fonts/mj/Mj_Calligraph.ttf",
            "Mj_Cap Medium": "/lib/persian-fonts/mj/Mj_Cap Medium.ttf",
            "Mj_Casablanca": "/lib/persian-fonts/mj/Mj_Casablanca.ttf",
            "Mj_Classic": "/lib/persian-fonts/mj/Mj_Classic.ttf",
            "Mj_colors'": "/lib/persian-fonts/mj/Mj_colors.ttf",
            "Mj_Contrast": "/lib/persian-fonts/mj/Mj_Contrast.ttf",
            "Mj_Cordoba": "/lib/persian-fonts/mj/Mj_Cordoba.ttf",
            "Mj_Curves": "/lib/persian-fonts/mj/Mj_Curves.ttf",
            "Mj_Dalal": "/lib/persian-fonts/mj/Mj_Dalal.ttf",
            "Mj_Dalghak": "/lib/persian-fonts/mj/Mj_Dalghak.ttf",
            "Mj_Damaa Light": "/lib/persian-fonts/mj/Mj_Damaa Light.ttf",
            "Mj_Damas": "/lib/persian-fonts/mj/Mj_Damas.ttf",
            "Mj_Decorative Bold": "/lib/persian-fonts/mj/Mj_Decorative Bold.ttf",
            "Mj_Diala": "/lib/persian-fonts/mj/Mj_Diala.ttf",
            "Mj_Digital Arabia": "/lib/persian-fonts/mj/Mj_Digital Arabia.ttf",
            "Mj_Dimona": "/lib/persian-fonts/mj/Mj_Dimona.ttf",
            "Mj_Dinar One Medium": "/lib/persian-fonts/mj/Mj_Dinar One Medium.ttf",
            "Mj_Dinar Two Medium": "/lib/persian-fonts/mj/Mj_Dinar Two Medium.ttf",
            "Mj_Diwani Normal": "/lib/persian-fonts/mj/Mj_Diwani Normal.ttf",
            "Mj_Domrol": "/lib/persian-fonts/mj/Mj_Domrol.ttf",
            "Mj_Donia": "/lib/persian-fonts/mj/Mj_Donia.ttf",
            "Mj_East Extra Mediom": "/lib/persian-fonts/mj/Mj_East Extra Mediom.ttf",
            "Mj_Ebrahim": "/lib/persian-fonts/mj/Mj_Ebrahim.ttf",
            "Mj_Egypt": "/lib/persian-fonts/mj/Mj_Egypt.ttf",
            "Mj_Ekhlass": "/lib/persian-fonts/mj/Mj_Ekhlass.ttf",
            "Mj_Elegant Medium": "/lib/persian-fonts/mj/Mj_Elegant Medium.ttf",
            "Mj_Elit": "/lib/persian-fonts/mj/Mj_Elit.ttf",
            "Mj_Extender": "/lib/persian-fonts/mj/Mj_Extender.ttf",
            "Mj_Extender X-Slant": "/lib/persian-fonts/mj/Mj_Extender X-Slant.ttf",
            "Mj_Extender X4": "/lib/persian-fonts/mj/Mj_Extender X4.ttf",
            "Mj_Extender X4 Deeper": "/lib/persian-fonts/mj/Mj_Extender X4 Deeper.ttf",
            "Mj_Extender X4 Super Fit": "/lib/persian-fonts/mj/Mj_Extender X4 Super Fit.ttf",
            "Mj_Fantezy": "/lib/persian-fonts/mj/Mj_Fantezy.ttf",
            "Mj_Farah": "/lib/persian-fonts/mj/Mj_Farah.ttf",
            "Mj_Faraj": "/lib/persian-fonts/mj/Mj_Faraj.ttf",
            "Mj_Farasha Mediom": "/lib/persian-fonts/mj/Mj_Farasha Mediom.ttf",
            "Mj_Faraz": "/lib/persian-fonts/mj/Mj_Faraz.ttf",
            "Mj_Fares Medium": "/lib/persian-fonts/mj/Mj_Fares Medium.ttf",
            "Mj_Farsi Simple Normal": "/lib/persian-fonts/mj/Mj_Farsi Simple Normal.ttf",
            "Mj_Faten": "/lib/persian-fonts/mj/Mj_Faten.ttf",
            "Mj_Fikrah Light": "/lib/persian-fonts/mj/Mj_Fikrah Light.ttf",
            "Mj_Flow": "/lib/persian-fonts/mj/Mj_Flow Regular.ttf",
            "Mj_Fonoon": "/lib/persian-fonts/mj/Mj_Fonoon.ttf",
            "Mj_Fossil": "/lib/persian-fonts/mj/Mj_Fossil.ttf",
            "Mj_Free": "/lib/persian-fonts/mj/Mj_Free.ttf",
            "Mj_Freehand": "/lib/persian-fonts/mj/Mj_Freehand.ttf",
            "Mj_Furat": "/lib/persian-fonts/mj/Mj_Furat.ttf",
            "Mj_Future": "/lib/persian-fonts/mj/Mj_Future.ttf",
            "Mj_Ghafeleh": "/lib/persian-fonts/mj/Mj_Ghafeleh.ttf",
            "Mj_Ghalam-1": "/lib/persian-fonts/mj/Mj_Ghalam-1.ttf",
            "Mj_Ghalam-2": "/lib/persian-fonts/mj/Mj_Ghalam-2.ttf",
            "Mj_Ghods": "/lib/persian-fonts/mj/Mj_Ghods.ttf",
            "Mj_Ghriba": "/lib/persian-fonts/mj/Mj_Ghriba.ttf",
            "Mj_Granada": "/lib/persian-fonts/mj/Mj_Granada.ttf",
            "Mj_Graphic": "/lib/persian-fonts/mj/Mj_Graphic.ttf",
            "Mj_Hajar": "/lib/persian-fonts/mj/Mj_Hajar.ttf",
            "Mj_Hammed": "/lib/persian-fonts/mj/Mj_Hammed.ttf",
            "Mj_Hasoneh": "/lib/persian-fonts/mj/Mj_Hasoneh.ttf",
            "Mj_Heritage One Bold": "/lib/persian-fonts/mj/Mj_Heritage One Bold.ttf",
            "Mj_Heritage Two Bold": "/lib/persian-fonts/mj/Mj_Heritage Two Bold.ttf",
            "Mj_Hesham Kufi": "/lib/persian-fonts/mj/Mj_Hesham Kufi.ttf",
            "Mj_Hili Book": "/lib/persian-fonts/mj/Mj_Hili Book.ttf",
            "Mj_Holool": "/lib/persian-fonts/mj/Mj_Holool Bold.ttf",
            "Mj_Hoor": "/lib/persian-fonts/mj/Mj_Hoor.ttf",
            "Mj_ichbilia": "/lib/persian-fonts/mj/Mj_Ichbilia.ttf",
            "Mj_Jaleh": "/lib/persian-fonts/mj/Mj_Jaleh.ttf",
            "Mj_Jamshid": "/lib/persian-fonts/mj/Mj_Jamshid.ttf",
            "Mj_Jarida": "/lib/persian-fonts/mj/Mj_Jarida.ttf",
            "Mj_Jordan": "/lib/persian-fonts/mj/Mj_Jordan.ttf",
            "Mj_Joude": "/lib/persian-fonts/mj/Mj_Joude.ttf",
            "Mj_Kaman": "/lib/persian-fonts/mj/Mj_Kaman.ttf",
            "Mj_Karwad": "/lib/persian-fonts/mj/Mj_Karwad.ttf",
            "Mj_Kayrawan": "/lib/persian-fonts/mj/Mj_Kayrawan.ttf",
            "Mj_Khateeb": "/lib/persian-fonts/mj/Mj_Khateeb.ttf",
            "Mj_Kids": "/lib/persian-fonts/mj/Mj_Kids.ttf",
            "Mj_King 1": "/lib/persian-fonts/mj/Mj_King 1.ttf",
            "Mj_King 2": "/lib/persian-fonts/mj/Mj_King 2.ttf",
            "Mj_Kofi_Ahram": "/lib/persian-fonts/mj/Mj_Kofi_Ahram.ttf",
            "Mj_Kofi_Modern": "/lib/persian-fonts/mj/Mj_Kofi_Modern.ttf",
            "Mj_Koufiya": "/lib/persian-fonts/mj/Mj_Koufiya.ttf",
            "Mj_Lab": "/lib/persian-fonts/mj/Mj_Lab.ttf",
            "Mj_Lady Medium": "/lib/persian-fonts/mj/Mj_Lady Medium.ttf",
            "Mj_Large": "/lib/persian-fonts/mj/Mj_Large.ttf",
            "Mj_Lebanon": "/lib/persian-fonts/mj/Mj_Lebanon.ttf",
            "Mj_Liner XL": "/lib/persian-fonts/mj/Mj_Liner XL.ttf",
            "Mj_Liner Print-out": "/lib/persian-fonts/mj/Mj_Liner Print-out.ttf",
            "Mj_Liner Screen": "/lib/persian-fonts/mj/Mj_Liner Screen.ttf",
            "Mj_Lithium": "/lib/persian-fonts/mj/Mj_Lithium.ttf",
            "Mj_Mahla": "/lib/persian-fonts/mj/Mj_Mahla.ttf",
            "Mj_Mahsoon": "/lib/persian-fonts/mj/Mj_Mahsoon.ttf",
            "Mj_Majd": "/lib/persian-fonts/mj/Mj_Majd.ttf",
            "Mj_Majed": "/lib/persian-fonts/mj/Mj_Majed.ttf",
            "Mj_Mandana": "/lib/persian-fonts/mj/Mj_Mandana.ttf",
            "Mj_Mani": "/lib/persian-fonts/mj/Mj_Mani.ttf",
            "Mj_Marpich": "/lib/persian-fonts/mj/Mj_Marpich.ttf",
            "Mj_Mashtour": "/lib/persian-fonts/mj/Mj_Mashtour.ttf",
            "Mj_Matin": "/lib/persian-fonts/mj/Mj_Matin.ttf",
            "Mj_Mavaheb": "/lib/persian-fonts/mj/Mj_Mavaheb.ttf",
            "Mj_Maveddat": "/lib/persian-fonts/mj/Mj_Maveddat.ttf",
            "Mj_Mazen": "/lib/persian-fonts/mj/Mj_Mazen.ttf",
            "Mj_Meem Medium": "/lib/persian-fonts/mj/Mj_Meem Medium.ttf",
            "Mj_Meghdad": "/lib/persian-fonts/mj/Mj_Meghdad.ttf",
            "Mj_Melika": "/lib/persian-fonts/mj/Mj_Melika.ttf",
            "Mj_Metal": "/lib/persian-fonts/mj/Mj_Metal.ttf",
            "Mj_Minaret": "/lib/persian-fonts/mj/Mj_Minaret.ttf",
            "Mj_Modern": "/lib/persian-fonts/mj/Mj_Modern.ttf",
            "Mj_Modern_1": "/lib/persian-fonts/mj/Mj_Modern_0.ttf",
            "Mj_Modern_2": "/lib/persian-fonts/mj/Mj_Modern_1.ttf",
            "Mj_Modern_3": "/lib/persian-fonts/mj/Mj_Modern_2.ttf",
            "Mj_Moez": "/lib/persian-fonts/mj/Mj_Moez .ttf",
            "Mj_Mohammad": "/lib/persian-fonts/mj/Mj_Mohammad.ttf",
            "Mj_Moharram Bold": "/lib/persian-fonts/mj/Mj_Moharram Bold.ttf",
            "Mj_Mokhtar": "/lib/persian-fonts/mj/Mj_Mokhtar.ttf",
            "Mj_Moshfegh": "/lib/persian-fonts/mj/Mj_Moshfegh.ttf",
            "Mj_Mousa": "/lib/persian-fonts/mj/Mj_Mousa.ttf",
            "Mj_Nabigha Light": "/lib/persian-fonts/mj/Mj_Nabigha Light.ttf",
            "Mj_Nadine": "/lib/persian-fonts/mj/Mj_Nadine.ttf",
            "Mj_Najah 3D": "/lib/persian-fonts/mj/Mj_Najah 3D.ttf",
            "Mj_Najm Medium": "/lib/persian-fonts/mj/Mj_Najm Medium.ttf",
            "Mj_Nami": "/lib/persian-fonts/mj/Mj_Nami.ttf",
            "Mj_Narrow Bold": "/lib/persian-fonts/mj/Mj_Narrow Bold.ttf",
            "Mj_Naskhi": "/lib/persian-fonts/mj/Mj_Naskhi.ttf",
            "Mj_Nasr": "/lib/persian-fonts/mj/Mj_Nasr.ttf",
            "Mj_Nawal": "/lib/persian-fonts/mj/Mj_Nawal.ttf",
            "Mj_Nawress": "/lib/persian-fonts/mj/Mj_Nawress.ttf",
            "Mj_Nazila": "/lib/persian-fonts/mj/Mj_Nazila.ttf",
            "Mj_Nazila 2": "/lib/persian-fonts/mj/Mj_Nazila 2.ttf",
            "Mj_Neda": "/lib/persian-fonts/mj/Mj_Neda.ttf",
            "Mj_Net": "/lib/persian-fonts/mj/Mj_Net.ttf",
            "Mj_New Bold": "/lib/persian-fonts/mj/Mj_New Bold.ttf",
            "Mj_Newspaper": "/lib/persian-fonts/mj/Mj_Newspaper.ttf",
            "Mj_Nidal": "/lib/persian-fonts/mj/Mj_Nidal.ttf",
            "Mj_Nil 1": "/lib/persian-fonts/mj/Mj_Nil 1.ttf",
            "Mj_Nil 2": "/lib/persian-fonts/mj/Mj_Nil 2.ttf",
            "Mj_Nil 3": "/lib/persian-fonts/mj/Mj_Nil 3.ttf",
            "Mj_Nissabouri": "/lib/persian-fonts/mj/Mj_Nissabouri.ttf",
            "Mj_Noor": "/lib/persian-fonts/mj/Mj_Noor.ttf",
            "Mj_Normal": "/lib/persian-fonts/mj/Mj_Normal.ttf",
            "Mj_Nova": "/lib/persian-fonts/mj/Mj_Nova.ttf",
            "Mj_Ojan": "/lib/persian-fonts/mj/Mj_Ojan.ttf",
            "Mj_Old": "/lib/persian-fonts/mj/Mj_Old.ttf",
            "Mj_Omid": "/lib/persian-fonts/mj/Mj_Omid.ttf",
            "Mj_Pakestan 1": "/lib/persian-fonts/mj/Mj_Pakestan.ttf",
            "Mj_Parand": "/lib/persian-fonts/mj/Mj_Parand.ttf",
            "Mj_Pashtu Bold": "/lib/persian-fonts/mj/Mj_Pashtu Bold.ttf",
            "Mj_Pashtu Digital": "/lib/persian-fonts/mj/Mj_Pashtu Digital.ttf",
            "Mj_Pashtu Star": "/lib/persian-fonts/mj/Mj_Pashtu Star.ttf",
            "Mj_Petra": "/lib/persian-fonts/mj/Mj_Petra.ttf",
            "Mj_Point": "/lib/persian-fonts/mj/Mj_Point.ttf",
            "Mj_Promoter": "/lib/persian-fonts/mj/Mj_Promoter.ttf",
            "Mj_Qantarat Extra Bold": "/lib/persian-fonts/mj/Mj_Qantarat Extra Bold.ttf",
            "Mj_Qatar": "/lib/persian-fonts/mj/Mj_Qatar.ttf",
            "Mj_Qertaj": "/lib/persian-fonts/mj/Mj_Qertaj.ttf",
            "Mj_Rabie": "/lib/persian-fonts/mj/Mj_Rabie.ttf",
            "Mj_Rafie": "/lib/persian-fonts/mj/Mj_Rafie.ttf",
            "Mj_Rajab": "/lib/persian-fonts/mj/Mj_Rajab.ttf",
            "Mj_Ramollah": "/lib/persian-fonts/mj/Mj_Ramollah.ttf",
            "Mj_Rana": "/lib/persian-fonts/mj/Mj_Rana.ttf",
            "Mj_Rashid": "/lib/persian-fonts/mj/Mj_Rashid.ttf",
            "Mj_Saadi": "/lib/persian-fonts/mj/Mj_Saadi.ttf",
            "Mj_Saeed": "/lib/persian-fonts/mj/Mj_Saeed.ttf",
            "Mj_Sahafa": "/lib/persian-fonts/mj/Mj_Sahafa.ttf",
            "Mj_Salem": "/lib/persian-fonts/mj/Mj_Salem.ttf",
            "Mj_Samra": "/lib/persian-fonts/mj/Mj_Samra.ttf",
            "Mj_Sanaa": "/lib/persian-fonts/mj/Mj_Sanaa.ttf",
            "Mj_Sandbad": "/lib/persian-fonts/mj/Mj_Sandbad.ttf",
            "Mj_Sattar": "/lib/persian-fonts/mj/Mj_Sattar.ttf",
            "Mj_Saudi Arabia": "/lib/persian-fonts/mj/Mj_Saudi Arabia.ttf",
            "Mj_Sayeh-1": "/lib/persian-fonts/mj/Mj_Sayeh-1.ttf",
            "Mj_Sayeh-2": "/lib/persian-fonts/mj/Mj_Sayeh-2.ttf",
            "Mj_Sazeh Bold": "/lib/persian-fonts/mj/Mj_Sazeh Bold.ttf",
            "Mj_Serif": "/lib/persian-fonts/mj/Mj_Serif.ttf",
            "Mj_Shablon": "/lib/persian-fonts/mj/Mj_Shablon.ttf",
            "Mj_Shadow": "/lib/persian-fonts/mj/Mj_Shadow.ttf",
            "Mj_Shafigh": "/lib/persian-fonts/mj/Mj_Shafigh.ttf",
            "Mj_Shafigh 2": "/lib/persian-fonts/mj/Mj_Shafigh 2.ttf",
            "Mj_Shafigh Mangle": "/lib/persian-fonts/mj/Mj_Shafigh Mangle.ttf",
            "Mj_Shehab": "/lib/persian-fonts/mj/Mj_Shehab.ttf",
            "Mj_Silicon": "/lib/persian-fonts/mj/Mj_Silicon.ttf",
            "Mj_Sima": "/lib/persian-fonts/mj/Mj_Sima.ttf",
            "Mj_Sina Drip": "/lib/persian-fonts/mj/MJ_SINA DRIP.TTF",
            "Mj_Slim High": "/lib/persian-fonts/mj/Mj_Slim High.ttf",
            "Mj_Smooth Light": "/lib/persian-fonts/mj/Mj_Smooth Light.ttf",
            "Mj_Soumer": "/lib/persian-fonts/mj/Mj_Soumer.ttf",
            "Mj_Sozar": "/lib/persian-fonts/mj/Mj_Sozar.ttf",
            "Mj_SS Three": "/lib/persian-fonts/mj/Mj_SS Three Light.ttf",
            "Mj_Striked": "/lib/persian-fonts/mj/Mj_Strike.ttf",
            "Mj_Sudan": "/lib/persian-fonts/mj/Mj_Sudan Regular.ttf",
            "Mj_Sudan Bold": "/lib/persian-fonts/mj/Mj_Sudan Bold Regular.ttf",
            "Mj_Susan": "/lib/persian-fonts/mj/Mj_Susan.ttf",
            "Mj_Tafseer": "/lib/persian-fonts/mj/Mj_Tafseer.ttf",
            "Mj_Tail Mediom": "/lib/persian-fonts/mj/Mj_Tail Mediom.ttf",
            "Mj_Takhteh": "/lib/persian-fonts/mj/Mj_Takhteh.ttf",
            "Mj_Talat": "/lib/persian-fonts/mj/Mj_Talat.ttf",
            "Mj_Tasmeem": "/lib/persian-fonts/mj/Mj_Tasmeem.ttf",
            "Mj_Tehran": "/lib/persian-fonts/mj/Mj_Tehran.ttf",
            "Mj_Text Medium": "/lib/persian-fonts/mj/Mj_Text Medium.ttf",
            "Mj_Thameen DemiBold": "/lib/persian-fonts/mj/Mj_Thameen DemiBold.ttf",
            "Mj __ Tikeh": "/lib/persian-fonts/mj/Mj_Tikeh.ttf",
            "Mj_Tunisia": "/lib/persian-fonts/mj/Mj_Tunisia.ttf",
            "Mj_TV Medium": "/lib/persian-fonts/mj/Mj_TV Medium.ttf",
            "Mj_Two Medium": "/lib/persian-fonts/mj/Mj_Two Medium.ttf",
            "Mj_Tye": "/lib/persian-fonts/mj/Mj_Tye.ttf",
            "Mj_Typographer": "/lib/persian-fonts/mj/Mj_Typographer.ttf",
            "Mj_Unique Bold": "/lib/persian-fonts/mj/Mj_Unique Bold.ttf",
            "Mj_Unique Bold Expanded": "/lib/persian-fonts/mj/Mj_Unique Bold Expanded.ttf",
            "Mj_Vafa": "/lib/persian-fonts/mj/Mj_Vafa.ttf",
            "Mj_Vanilla": "/lib/persian-fonts/mj/Mj_Vanilla.ttf",
            "Mj_Wafi": "/lib/persian-fonts/mj/Mj_Wafi.ttf",
            "Mj_Wide Extra Italic": "/lib/persian-fonts/mj/Mj_Wide Extra Italic.ttf",
            "Mj_Wide Extra": "/lib/persian-fonts/mj/Mj_Wide Extra.ttf",
            "Mj_Wood": "/lib/persian-fonts/mj/Mj_Wood.ttf",
            "Mj_Yalda": "/lib/persian-fonts/mj/Mj_Yalda.ttf",
            "Mj_Zobeir": "/lib/persian-fonts/mj/Mj_Zobeir.ttf",
            "Mj_Zohal": "/lib/persian-fonts/mj/Mj_Zohal.ttf",
            "Mj_Zoheir": "/lib/persian-fonts/mj/Mj_Zoheir.ttf",
        };

        const fontCache = new Map();
        const customFontBuffers = new Map();
        let paperReady = false;

        function ensureOpentype() {
            if (typeof opentype === "undefined") {
                throw new Error("کتابخانه opentype.js بارگذاری نشده است.");
            }
        }

        function ensurePaper() {
            if (typeof paper === "undefined") {
                throw new Error("کتابخانه paper.js بارگذاری نشده است.");
            }
            if (paperReady) {
                return;
            }
            const canvas = document.createElement("canvas");
            canvas.width = 8;
            canvas.height = 8;
            paper.setup(canvas);
            paper.settings.applyMatrix = true;
            paperReady = true;
        }

        function pxToCorelUnits(px) {
            return Math.round(Number(px) * __S.PX_TO_COREL);
        }

        function normalizeHexColor(color) {
            if (!color) {
                return "#000000";
            }
            const value = String(color).trim();
            if (/^#[0-9a-fA-F]{6}$/.test(value)) {
                return value.toUpperCase();
            }
            if (/^#[0-9a-fA-F]{3}$/.test(value)) {
                return ("#" + value[1] + value[1] + value[2] + value[2] + value[3] + value[3]).toUpperCase();
            }
            return value;
        }

        function compactCorelPathD(d) {
            if (!d) {
                return "";
            }
            return String(d)
                .replace(/,/g, " ")
                .replace(/([a-zA-Z])\s+/g, "$1")
                .replace(/\s+([a-zA-Z])/g, "$1")
                .replace(/(-?\d+\.\d+)/g, function (num) {
                    return String(Math.round(Number(num)));
                })
                .replace(/\s+/g, " ")
                .replace(/ ([MLHVCSQTAZ])/gi, "$1")
                .replace(/([MLHVCSQTAZ]) /gi, "$1")
                .trim();
        }

        /**
         * فقط مختصات path را مقیاس می‌دهد (نه پرچم‌های قوس A).
         */
        function scalePathDataToCorel(d) {
            if (!d) {
                return "";
            }
            const tokens = String(d).match(/[a-zA-Z]|[+-]?(?:\d*\.\d+|\d+)(?:[eE][+-]?\d+)?/g);
            if (!tokens) {
                return "";
            }
            let i = 0;
            let command = "";
            const out = [];

            function read() {
                return tokens[i++];
            }

            function scaleNum(raw) {
                return String(pxToCorelUnits(Number(raw)));
            }

            while (i < tokens.length) {
                if (/^[a-zA-Z]$/.test(tokens[i])) {
                    command = read();
                    out.push(command);
                }
                if (!command) {
                    break;
                }
                const cmd = command.toUpperCase();

                if (cmd === "Z") {
                    continue;
                }

                if (cmd === "H") {
                    while (i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])) {
                        out.push(scaleNum(read()));
                    }
                    continue;
                }

                if (cmd === "V") {
                    while (i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])) {
                        out.push(scaleNum(read()));
                    }
                    continue;
                }

                if (cmd === "A") {
                    while (i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])) {
                        out.push(scaleNum(read())); // rx
                        out.push(scaleNum(read())); // ry
                        out.push(read()); // rotation
                        out.push(read()); // large-arc
                        out.push(read()); // sweep
                        out.push(scaleNum(read())); // x
                        out.push(scaleNum(read())); // y
                    }
                    continue;
                }

                // M L T Q S C — همه اعداد مختصات‌اند
                while (i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])) {
                    out.push(scaleNum(read()));
                }
            }

            return out.join(" ").replace(/\s+/g, " ").trim();
        }

        function hasArabicScript(text) {
            return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text || "");
        }

        function lastLetterJoinType(text) {
            const chars = Array.from(String(text || ""));
            for (let i = chars.length - 1; i >= 0; i--) {
                const t = arabicJoinType(chars[i]);
                if (t !== "T") {
                    return t;
                }
            }
            return "U";
        }

        /**
         * R = فقط از راست وصل می‌شود (ا د ر و ...)
         * D = از دو طرف وصل می‌شود
         * T = اعراب شفاف
         * U = جدا (فاصله، همزه، لاتین)
         */
        function arabicJoinType(ch) {
            if (!ch) {
                return "U";
            }
            if (/\s/.test(ch)) {
                return "U";
            }
            const code = ch.charCodeAt(0);
            if (
                (code >= 0x064b && code <= 0x065f) ||
                code === 0x0670 ||
                (code >= 0x06d6 && code <= 0x06ed)
            ) {
                return "T";
            }
            if (ch === "ء") {
                return "U";
            }
            if (/[اأإآدذرزوؤةٱژ]/.test(ch)) {
                return "R";
            }
            if (
                (code >= 0x0600 && code <= 0x06ff) ||
                (code >= 0x0750 && code <= 0x077f) ||
                (code >= 0x08a0 && code <= 0x08ff) ||
                (code >= 0xfb50 && code <= 0xfdff) ||
                (code >= 0xfe70 && code <= 0xfeff)
            ) {
                return "D";
            }
            return "U";
        }

        function splitLineIntoClustersAndGaps(text) {
            const s = String(text || "");
            const pieces = [];
            let i = 0;
            while (i < s.length) {
                if (/\s/.test(s.charAt(i))) {
                    let count = 0;
                    while (i < s.length && /\s/.test(s.charAt(i))) {
                        count++;
                        i++;
                    }
                    pieces.push({ type: "space", count: count });
                    continue;
                }
                const start = i;
                let current = s.charAt(i);
                i++;
                while (i < s.length) {
                    const next = s.charAt(i);
                    if (/\s/.test(next)) {
                        break;
                    }
                    const t = arabicJoinType(next);
                    if (t === "U") {
                        break;
                    }
                    if (t === "T") {
                        current += next;
                        i++;
                        continue;
                    }
                    const prev = lastLetterJoinType(current);
                    if (prev === "D" && (t === "D" || t === "R")) {
                        current += next;
                        i++;
                    } else {
                        break;
                    }
                }
                pieces.push({ type: "cluster", text: current, start: start });
            }
            return pieces;
        }

        function spaceAdvancePx(font, fontSize) {
            try {
                const glyph = font.charToGlyph(" ");
                return ((Number(glyph.advanceWidth) || font.unitsPerEm * 0.25) * fontSize) / font.unitsPerEm;
            } catch (e) {
                return fontSize * 0.25;
            }
        }

        function measureJoiningClusterLineWidth(font, logicalLine, fontSize, letterSpacing) {
            const spacing = Number(letterSpacing) || 0;
            const pieces = splitLineIntoClustersAndGaps(logicalLine);
            const ordered = hasArabicScript(logicalLine) ? pieces.slice().reverse() : pieces;
            let w = 0;
            ordered.forEach(function (piece, idx) {
                if (piece.type === "space") {
                    w += spaceAdvancePx(font, fontSize) * piece.count;
                    return;
                }
                const visual = toVisualRtlRun(piece.text, font);
                w += measureGlyphRunWidth(font, visual, fontSize, spacing);
                const next = ordered[idx + 1];
                if (next && next.type !== "space") {
                    w += spacing;
                }
            });
            return w;
        }

        function glyphLineToJoiningClusterPaths(
            font,
            logicalLine,
            logicalColors,
            fontSize,
            letterSpacing,
            startX,
            baselineY,
            defaultFill
        ) {
            const fallback = normalizeHexColor(defaultFill || "#000000");
            const spacing = Number(letterSpacing) || 0;
            const pieces = splitLineIntoClustersAndGaps(logicalLine);
            const ordered = hasArabicScript(logicalLine) ? pieces.slice().reverse() : pieces;
            let x = startX;
            const chunks = [];
            ordered.forEach(function (piece, idx) {
                if (piece.type === "space") {
                    x += spaceAdvancePx(font, fontSize) * piece.count;
                    return;
                }
                const colorSlice = Array.isArray(logicalColors)
                    ? logicalColors.slice(piece.start, piece.start + piece.text.length)
                    : null;
                const visual = toVisualRtlRunWithColors(piece.text, colorSlice, fallback, font);
                const visualColors = visual.colors || [];
                const glyphPieces = [];
                let glyphIndex = 0;
                forEachGlyph(font, visual.text, fontSize, spacing, x, baselineY, function (glyph, gx, gy) {
                    const fill = normalizeHexColor(
                        visualColors[Math.min(glyphIndex, Math.max(0, visualColors.length - 1))] || fallback
                    );
                    glyphIndex++;
                    const bodies = [];
                    const dots = [];
                    const gd = otPathToD(glyph.getPath(gx, gy, fontSize));
                    if (gd && gd.length > 4) {
                        splitGlyphContours(gd).forEach(function (part) {
                            if (!part || !part.d) {
                                return;
                            }
                            if (part.role === "dot") {
                                dots.push(part.d);
                            } else {
                                bodies.push(part.d);
                            }
                        });
                    }
                    glyphPieces.push({ fill: fill, bodies: bodies, dots: dots });
                });
                // Same-color neighbors may share one compound. A color change starts a new path.
                let gi = 0;
                while (gi < glyphPieces.length) {
                    const fill = glyphPieces[gi].fill;
                    const bodies = [];
                    const dots = [];
                    let gj = gi;
                    while (gj < glyphPieces.length && glyphPieces[gj].fill === fill) {
                        bodies.push.apply(bodies, glyphPieces[gj].bodies);
                        dots.push.apply(dots, glyphPieces[gj].dots);
                        gj++;
                    }
                    if (bodies.length) {
                        chunks.push({
                            d: bodies.length === 1 ? bodies[0] : weldPathData(bodies),
                            fill: fill,
                            role: "body",
                        });
                    }
                    dots.forEach(function (dotD) {
                        chunks.push({ d: dotD, fill: fill, role: "dot" });
                    });
                    gi = gj;
                }
                x += measureGlyphRunWidth(font, visual.text, fontSize, spacing);
                const next = ordered[idx + 1];
                if (next && next.type !== "space") {
                    x += spacing;
                }
            });
            return chunks;
        }
        function glyphExistsInFont(font, ch) {
            if (!font || ch == null || ch === "") {
                return false;
            }
            if (/\s/.test(ch)) {
                return true;
            }
            try {
                if (typeof font.charToGlyphIndex === "function") {
                    const idx = font.charToGlyphIndex(ch);
                    if (!idx) {
                        return false;
                    }
                }
                const glyph = font.charToGlyph(ch);
                if (!glyph) {
                    return false;
                }
                if (glyph.name === ".notdef") {
                    return false;
                }
                if (glyph.index === 0) {
                    return false;
                }
                return true;
            } catch (e) {
                return false;
            }
        }

        function needsComplexArabicShaping(text) {
            const chars = Array.from(String(text || ""));
            let joiners = 0;
            for (let i = 0; i < chars.length; i++) {
                const t = arabicJoinType(chars[i]);
                if (t === "T") {
                    return true;
                }
                if (t === "D" || t === "R") {
                    joiners++;
                    if (joiners >= 2) {
                        return true;
                    }
                } else {
                    joiners = 0;
                }
            }
            return false;
        }

        function isUsableHarfBuzzApi(api) {
            return !!(
                api &&
                typeof api.createBlob === "function" &&
                typeof api.createFace === "function" &&
                typeof api.createFont === "function" &&
                typeof api.createBuffer === "function" &&
                typeof api.shape === "function"
            );
        }

        function getHarfBuzzApi() {
            if (isUsableHarfBuzzApi(__S.global.hb)) {
                return __S.global.hb;
            }
            if (isUsableHarfBuzzApi(__S.global.HarfBuzz)) {
                return __S.global.HarfBuzz;
            }
            if (isUsableHarfBuzzApi(__S.global.harfbuzz)) {
                return __S.global.harfbuzz;
            }
            return null;
        }

        function harfBuzzMissingWarning() {
            if (__S.global.DesignHarfBuzz && typeof __S.global.DesignHarfBuzz.didFail === "function" && __S.global.DesignHarfBuzz.didFail()) {
                return __S.global.DesignHarfBuzz.failMessage || __S.__designVectorShapingApi.__state.COMPLEX_SHAPING_WARNING;
            }
            if (__S.global.__harfbuzzLoadError) {
                return String(__S.global.__harfbuzzLoadError);
            }
            return __S.__designVectorShapingApi.__state.COMPLEX_SHAPING_WARNING;
        }

        function reshapeArabic(text) {
            // Not a shaping path. Persian/Arabic joins only inside shapeWithHarfBuzz.
            return String(text || "");
        }

        function toVisualRtlRun(text) {
            return String(text || "");
        }

        return {
            ensureOpentype,
            ensurePaper,
            pxToCorelUnits,
            normalizeHexColor,
            compactCorelPathD,
            scalePathDataToCorel,
            hasArabicScript,
            lastLetterJoinType,
            arabicJoinType,
            splitLineIntoClustersAndGaps,
            spaceAdvancePx,
            measureJoiningClusterLineWidth,
            glyphLineToJoiningClusterPaths,
            glyphExistsInFont,
            needsComplexArabicShaping,
            isUsableHarfBuzzApi,
            getHarfBuzzApi,
            harfBuzzMissingWarning,
            reshapeArabic,
            toVisualRtlRun,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {
                get FONT_URLS() {
                    return FONT_URLS;
                },
                get customFontBuffers() {
                    return customFontBuffers;
                },
                get fontCache() {
                    return fontCache;
                },
            },
        };
    }

    window.DesignVectorFonts = { create };
})();
