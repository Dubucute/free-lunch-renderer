// 9. YOUR FILM — "ANG MATANDANG NASA LABAS NG SIMBAHAN" (Cartoon Kit v14)
    //    Channel watermark: @kwentonijeng (subtle outer wall + inner nave wall)
    //    Opening: Sky -> Fast Drone Dive Inside 3D Church -> Out to Tatay
    //    Outro:   Symmetrical Reverse Drone Pull-back to Starry Night Sky
    //    Audio:   Puck (narrator) + Zephyr (Miguel) + Orus (Tatay) + Panaginip BGM
    // =========================================================================
    function makeLook(name, base, changes) { Parts.LOOKS[name] = { ...Parts.LOOKS[base], ...changes }; }

    makeLook('miguel', 'youngman', {
      skin: '#d9a47c', hair: '#1d1512', hairStyle: 'youth_messy',
      hat: null, outfit: 'barong', main: '#f6f0e2', second: '#2b3246',
      bigArms: false, scale: 0.94,
    });
    makeLook('tatay', 'man', {
      skin: '#b88360', hair: '#8f929a', hairStyle: 'elder_receding',
      hat: null, outfit: 'jacket', main: '#695140', second: '#342c28',
      bigArms: false, scale: 0.91,
    });
    makeLook('father', 'man', {
      skin: '#d9a882', hair: '#4a464f', hairStyle: 'priest_comb', mustache: false,
      hat: null, outfit: 'barong', main: '#f6f1e6', second: '#f6f1e6',
      bigArms: false, scale: 0.95,
    });

    const DURATION = 356.390;
    const SEGS = {"act1_narr": {"label": "act1_narr", "file": "matanda_act1_narr.wav", "start": 8.5, "end": 27.65, "dur": 19.15}, "act1_dlg": {"label": "act1_dlg", "file": "matanda_act1_dlg.wav", "start": 28.55, "end": 49.71, "dur": 21.16}, "act2_narr": {"label": "act2_narr", "file": "matanda_act2_narr.wav", "start": 50.91, "end": 67.03, "dur": 16.12}, "act2_dlg": {"label": "act2_dlg", "file": "matanda_act2_dlg.wav", "start": 67.83, "end": 112.06, "dur": 44.23}, "act3_narr1": {"label": "act3_narr1", "file": "matanda_act3_narr1.wav", "start": 113.36, "end": 125.71, "dur": 12.35}, "act3_dlg1": {"label": "act3_dlg1", "file": "matanda_act3_dlg1.wav", "start": 126.41, "end": 141.91, "dur": 15.5}, "act3_narr2": {"label": "act3_narr2", "file": "matanda_act3_narr2.wav", "start": 142.71, "end": 154.98, "dur": 12.27}, "act3_dlg2": {"label": "act3_dlg2", "file": "matanda_act3_dlg2.wav", "start": 155.58, "end": 217.59, "dur": 62.01}, "act4_narr": {"label": "act4_narr", "file": "matanda_act4_narr.wav", "start": 219.09, "end": 234.07, "dur": 14.98}, "act4_dlg": {"label": "act4_dlg", "file": "matanda_act4_dlg.wav", "start": 234.87, "end": 271.5, "dur": 36.63}, "act5_narr": {"label": "act5_narr", "file": "matanda_act5_narr.wav", "start": 273.1, "end": 302.29, "dur": 29.19}, "act5_letter": {"label": "act5_letter", "file": "matanda_act5_letter.wav", "start": 303.39, "end": 348.89, "dur": 45.5}};

    const CAPTIONS = [
      { start: 8.50, end: 10.64, text: "Bawat bisperas ng Pasko,", speaker: null, words: [8.50, 9.03, 9.83, 10.02] },
      { start: 10.64, end: 13.65, text: "may isang matandang lalaking laging", speaker: null, words: [10.64, 10.92, 11.45, 12.28, 13.09] },
      { start: 13.65, end: 16.13, text: "nakaupo sa gilid ng hagdan", speaker: null, words: [13.65, 14.61, 14.86, 15.39, 15.58] },
      { start: 16.13, end: 19.51, text: "ng simbahan. Hindi siya pumapasok.", speaker: null, words: [16.13, 16.32, 17.30, 17.82, 18.32] },
      { start: 19.51, end: 22.03, text: "Hindi rin siya humihingi ng", speaker: null, words: [19.51, 20.04, 20.32, 20.82, 21.84] },
      { start: 22.03, end: 24.62, text: "limos. At walang kahit sinong", speaker: null, words: [22.03, 22.73, 22.97, 23.53, 24.06] },
      { start: 24.62, end: 27.52, text: "nakakaalam ng pangalan niya.", speaker: null, words: [24.62, 25.86, 26.05, 26.85] },
      { start: 28.55, end: 30.56, text: "Tay, magsisimula na po ang", speaker: 'miguel', words: [28.55, 28.86, 29.92, 30.12, 30.33] },
      { start: 30.56, end: 32.38, text: "Misa. Pasok po kayo sa", speaker: 'miguel', words: [30.56, 31.11, 31.55, 31.76, 32.17] },
      { start: 32.38, end: 34.59, text: "loob, may bakante pang upuan", speaker: 'miguel', words: [32.38, 32.87, 33.10, 33.74, 34.00] },
      { start: 34.59, end: 35.38, text: "sa likod.", speaker: 'miguel', words: [34.59, 34.80] },
      { start: 35.38, end: 37.42, text: "Malamig po dito sa labas.", speaker: 'miguel', words: [35.38, 36.02, 36.23, 36.64, 36.85] },
      { start: 37.42, end: 38.70, text: "Salamat, hijo.", speaker: 'tatay', words: [37.42, 38.15] },
      { start: 38.70, end: 40.27, text: "Mas presko lang dito sa", speaker: 'tatay', words: [38.70, 38.93, 39.39, 39.65, 40.06] },
      { start: 40.27, end: 41.54, text: "labas. Sige na,", speaker: 'tatay', words: [40.27, 40.85, 41.26] },
      { start: 41.54, end: 43.22, text: "baka hanapin ka na ni", speaker: 'tatay', words: [41.54, 41.96, 42.60, 42.81, 43.01] },
      { start: 43.22, end: 43.82, text: "Father.", speaker: 'tatay', words: [43.22] },
      { start: 43.82, end: 45.20, text: "Saglit lang po, Tay.", speaker: 'miguel', words: [43.82, 44.28, 44.54, 44.82] },
      { start: 45.20, end: 47.41, text: "Kung sakaling magbago ang isip", speaker: 'miguel', words: [45.20, 45.45, 46.12, 46.77, 47.00] },
      { start: 47.41, end: 49.03, text: "niyo, bukas lang po ang", speaker: 'miguel', words: [47.41, 47.90, 48.34, 48.59, 48.80] },
      { start: 49.03, end: 49.61, text: "pinto.", speaker: 'miguel', words: [49.03] },
      { start: 50.95, end: 53.37, text: "Hindi na nawala ang matandang", speaker: null, words: [50.95, 51.43, 51.66, 52.35, 52.60] },
      { start: 53.37, end: 55.89, text: "iyon tuwing bisperas ng Pasko.", speaker: null, words: [53.37, 53.83, 54.34, 55.08, 55.25] },
      { start: 55.89, end: 58.34, text: "Hanggang sa nakasanayan na rin", speaker: null, words: [55.89, 56.46, 56.69, 57.85, 58.08] },
      { start: 58.34, end: 60.65, text: "ni Miguel na lumabas bago", speaker: null, words: [58.34, 58.57, 59.25, 59.48, 60.19] },
      { start: 60.65, end: 61.45, text: "ang Misa,", speaker: null, words: [60.65, 60.90] },
      { start: 61.45, end: 64.15, text: "may dalang dalawang tasang mainit", speaker: null, words: [61.45, 61.70, 62.21, 62.95, 63.46] },
      { start: 64.15, end: 65.97, text: "na kape at mainit na", speaker: null, words: [64.15, 64.38, 64.83, 65.06, 65.75] },
      { start: 65.97, end: 66.87, text: "bibingka.", speaker: null, words: [65.97] },
      { start: 67.83, end: 69.41, text: "Para po sa inyo, Tay.", speaker: 'miguel', words: [67.83, 68.22, 68.41, 68.60, 69.06] },
      { start: 69.41, end: 70.91, text: "Walang bayad po iyan,", speaker: 'miguel', words: [69.41, 69.85, 70.26, 70.45] },
      { start: 70.91, end: 71.89, text: "share ko lang.", speaker: 'miguel', words: [70.91, 71.32, 71.52] },
      { start: 71.89, end: 73.62, text: "Aba, nag-abala ka pa.", speaker: 'tatay', words: [71.89, 72.33, 73.10, 73.29] },
      { start: 73.62, end: 75.42, text: "Kumusta ka naman, hijo?", speaker: 'tatay', words: [73.62, 74.22, 74.42, 74.90] },
      { start: 75.42, end: 77.53, text: "Kumakain ka ba nang maayos?", speaker: 'tatay', words: [75.42, 76.19, 76.39, 76.58, 76.82] },
      { start: 77.53, end: 79.45, text: "Kumusta ang pag-aaral mo?", speaker: 'tatay', words: [77.53, 78.14, 78.35, 79.13] },
      { start: 79.45, end: 80.24, text: "Opo, Tay.", speaker: 'miguel', words: [79.45, 79.89] },
      { start: 80.24, end: 81.88, text: "Honor student nga po ako", speaker: 'miguel', words: [80.24, 80.65, 81.11, 81.33, 81.52] },
      { start: 81.88, end: 83.05, text: "noong isang sem.", speaker: 'miguel', words: [81.88, 82.29, 82.70] },
      { start: 83.05, end: 84.67, text: "Gusto po kasi ni Father", speaker: 'miguel', words: [83.05, 83.46, 83.66, 84.04, 84.24] },
      { start: 84.67, end: 86.63, text: "na magtapos muna ako bago", speaker: 'miguel', words: [84.67, 84.86, 85.49, 85.88, 86.24] },
      { start: 86.63, end: 88.42, text: "ako mag-isip kung ano ang", speaker: 'miguel', words: [86.63, 86.99, 87.60, 87.84, 88.20] },
      { start: 88.42, end: 89.76, text: "gusto ko sa buhay.", speaker: 'miguel', words: [88.42, 88.83, 89.02, 89.22] },
      { start: 89.76, end: 92.28, text: "Mabait talaga ang parokyang ito.", speaker: 'tatay', words: [89.76, 90.34, 90.92, 91.14, 91.79] },
      { start: 92.28, end: 92.94, text: "Alam mo,", speaker: 'tatay', words: [92.28, 92.67] },
      { start: 92.94, end: 94.97, text: "malamig talaga ang hangin sa", speaker: 'tatay', words: [92.94, 93.54, 94.12, 94.34, 94.77] },
      { start: 94.97, end: 97.54, text: "pintong iyan pagsapit ng hatinggabi.", speaker: 'tatay', words: [94.97, 95.42, 95.81, 96.44, 96.59] },
      { start: 97.54, end: 100.00, text: "Pero masarap pakinggan ang kampana", speaker: 'tatay', words: [97.54, 97.93, 98.53, 99.18, 99.40] },
      { start: 100.00, end: 102.19, text: "kapag tahimik ang buong bayan.", speaker: 'tatay', words: [100.00, 100.41, 101.02, 101.23, 101.64] },
      { start: 102.19, end: 104.17, text: "Parang kabisado niyo na po", speaker: 'miguel', words: [102.19, 102.62, 103.40, 103.78, 103.98] },
      { start: 104.17, end: 104.98, text: "rito, Tay.", speaker: 'miguel', words: [104.17, 104.63] },
      { start: 104.98, end: 107.01, text: "Dati po ba kayong nagsisimba", speaker: 'miguel', words: [104.98, 105.37, 105.56, 105.75, 106.19] },
      { start: 107.01, end: 107.53, text: "dito?", speaker: 'miguel', words: [107.01] },
      { start: 107.53, end: 108.92, text: "Matagal na, hijo.", speaker: 'tatay', words: [107.53, 108.13, 108.40] },
      { start: 108.92, end: 110.78, text: "Noong may malakas pang ulan", speaker: 'tatay', words: [108.92, 109.33, 109.54, 110.15, 110.39] },
      { start: 110.78, end: 111.97, text: "isang Disyembre.", speaker: 'tatay', words: [110.78, 111.19] },
      { start: 113.36, end: 114.29, text: "Isang taon,", speaker: null, words: [113.36, 113.80] },
      { start: 114.29, end: 116.42, text: "bumuhos ang malakas na ulan", speaker: null, words: [114.29, 114.93, 115.16, 115.80, 116.01] },
      { start: 116.42, end: 118.24, text: "bago ang Noche Buena.", speaker: null, words: [116.42, 116.83, 117.07, 117.50] },
      { start: 118.24, end: 120.76, text: "Nagmamadali ang lahat papasok ng", speaker: null, words: [118.24, 119.29, 119.52, 119.96, 120.60] },
      { start: 120.76, end: 122.70, text: "simbahan. Pero si Tatay,", speaker: null, words: [120.76, 121.57, 121.98, 122.19] },
      { start: 122.70, end: 124.45, text: "nandoon pa rin sa silong", speaker: null, words: [122.70, 123.34, 123.55, 123.78, 123.99] },
      { start: 124.45, end: 125.62, text: "ng lumang arko.", speaker: null, words: [124.45, 124.61, 125.07] },
      { start: 126.41, end: 128.51, text: "Tay, basang-basa na po kayo!", speaker: 'miguel', words: [126.41, 126.71, 127.57, 127.77, 127.97] },
      { start: 128.51, end: 130.13, text: "Dito na po muna kayo", speaker: 'miguel', words: [128.51, 128.92, 129.12, 129.32, 129.73] },
      { start: 130.13, end: 131.62, text: "sa may loob ng pinto,", speaker: 'miguel', words: [130.13, 130.33, 130.56, 130.96, 131.11] },
      { start: 131.62, end: 133.06, text: "kahit sa gilid lang.", speaker: 'miguel', words: [131.62, 132.05, 132.25, 132.68] },
      { start: 133.06, end: 134.31, text: "Huwag na, hijo.", speaker: 'tatay', words: [133.06, 133.49, 133.77] },
      { start: 134.31, end: 136.39, text: "Mapuputikan lang ang sahig.", speaker: 'tatay', words: [134.31, 135.35, 135.60, 135.82] },
      { start: 136.39, end: 138.03, text: "Dito lang ako sa tabi", speaker: 'tatay', words: [136.39, 136.79, 137.04, 137.42, 137.62] },
      { start: 138.03, end: 138.71, text: "ng hagdan,", speaker: 'tatay', words: [138.03, 138.18] },
      { start: 138.71, end: 140.17, text: "sapat na sa akin ang", speaker: 'tatay', words: [138.71, 139.14, 139.34, 139.54, 139.95] },
      { start: 140.17, end: 141.57, text: "marinig ang Misa.", speaker: 'tatay', words: [140.17, 140.80, 141.03] },
      { start: 142.73, end: 144.75, text: "Sa unang pagkakataon,", speaker: null, words: [142.73, 142.96, 143.46] },
      { start: 144.75, end: 147.28, text: "hindi na umalis si Miguel.", speaker: null, words: [144.75, 145.25, 145.48, 146.18, 146.42] },
      { start: 147.28, end: 149.31, text: "Umupo siya sa tabi ng", speaker: null, words: [147.28, 147.96, 148.42, 148.66, 149.13] },
      { start: 149.31, end: 151.53, text: "matanda sa gitna ng lamig,", speaker: null, words: [149.31, 150.04, 150.27, 150.77, 150.95] },
      { start: 151.53, end: 153.58, text: "hanggang sa kusa na siyang", speaker: null, words: [151.53, 152.11, 152.35, 152.82, 153.05] },
      { start: 153.58, end: 154.73, text: "nagkuwento.", speaker: null, words: [153.58] },
      { start: 155.58, end: 157.15, text: "Alam niyo po, Tay,", speaker: 'miguel', words: [155.58, 156.04, 156.50, 156.81] },
      { start: 157.15, end: 158.24, text: "tuwing Pasko,", speaker: 'miguel', words: [157.15, 157.67] },
      { start: 158.24, end: 160.61, text: "naiinggit pa rin ako minsan", speaker: 'miguel', words: [158.24, 159.18, 159.41, 159.67, 160.10] },
      { start: 160.61, end: 163.20, text: "sa mga pamilyang magkakasama.", speaker: 'miguel', words: [160.61, 160.84, 161.10, 161.87] },
      { start: 163.20, end: 165.46, text: "Dito po kasi ako iniwan", speaker: 'miguel', words: [163.20, 163.65, 163.88, 164.34, 164.77] },
      { start: 165.46, end: 167.23, text: "noong sanggol pa ako,", speaker: 'miguel', words: [165.46, 165.94, 166.48, 166.71] },
      { start: 167.23, end: 169.53, text: "sa mismong baitang na ito.", speaker: 'miguel', words: [167.23, 167.46, 168.00, 168.71, 168.94] },
      { start: 169.53, end: 170.82, text: "Sabi ni Father,", speaker: 'miguel', words: [169.53, 169.99, 170.22] },
      { start: 170.82, end: 172.96, text: "nakabalot lang daw po ako", speaker: 'miguel', words: [170.82, 171.76, 172.04, 172.30, 172.53] },
      { start: 172.96, end: 174.27, text: "sa lumang kumot,", speaker: 'miguel', words: [172.96, 173.19, 173.70] },
      { start: 174.27, end: 176.67, text: "tapos may kasamang maliit na", speaker: 'miguel', words: [174.27, 174.76, 175.02, 175.76, 176.44] },
      { start: 176.67, end: 177.65, text: "tansong krus.", speaker: 'miguel', words: [176.67, 177.21] },
      { start: 177.65, end: 179.73, text: "Itong suot ko po ngayon.", speaker: 'miguel', words: [177.65, 178.14, 178.60, 178.83, 179.06] },
      { start: 179.73, end: 181.54, text: "At... hindi ka ba galit", speaker: 'tatay', words: [179.73, 180.11, 180.60, 180.82, 181.05] },
      { start: 181.54, end: 183.16, text: "sa kanila, hijo?", speaker: 'tatay', words: [181.54, 181.77, 182.54] },
      { start: 183.16, end: 185.30, text: "Sa taong nang-iwan sa'yo sa", speaker: 'tatay', words: [183.16, 183.38, 183.87, 184.61, 185.07] },
      { start: 185.30, end: 185.94, text: "lamig?", speaker: 'tatay', words: [185.30] },
      { start: 185.94, end: 188.17, text: "Dati po, noong bata ako,", speaker: 'miguel', words: [185.94, 186.40, 186.71, 187.20, 187.66] },
      { start: 188.17, end: 190.82, text: "umiiyak ako at nagtataka.", speaker: 'miguel', words: [188.17, 189.06, 189.49, 189.72] },
      { start: 190.82, end: 192.56, text: "Pero sabi ni Father,", speaker: 'miguel', words: [190.82, 191.28, 191.74, 191.96] },
      { start: 192.56, end: 194.88, text: "baka hindi naman nila ako", speaker: 'miguel', words: [192.56, 193.02, 193.51, 193.99, 194.45] },
      { start: 194.88, end: 198.21, text: "pinabayaan. Baka iniwan nila ako", speaker: 'miguel', words: [194.88, 196.18, 196.64, 197.33, 197.78] },
      { start: 198.21, end: 200.38, text: "rito dahil alam nilang may", speaker: 'miguel', words: [198.21, 198.67, 199.16, 199.62, 200.13] },
      { start: 200.38, end: 203.40, text: "mag-aalaga sa akin. Kaya ngayon,", speaker: 'miguel', words: [200.38, 201.50, 201.73, 202.34, 202.80] },
      { start: 203.40, end: 205.44, text: "wala na po akong galit.", speaker: 'miguel', words: [203.40, 203.86, 204.09, 204.32, 204.80] },
      { start: 205.44, end: 207.33, text: "Sana lang po makita ko", speaker: 'miguel', words: [205.44, 205.90, 206.19, 206.42, 207.10] },
      { start: 207.33, end: 209.33, text: "sila kahit isang beses,", speaker: 'miguel', words: [207.33, 207.79, 208.27, 208.76] },
      { start: 209.33, end: 211.88, text: "para sabihing maayos ako at", speaker: 'miguel', words: [209.33, 209.79, 210.53, 211.22, 211.65] },
      { start: 211.88, end: 213.89, text: "nagpapasalamat ako.", speaker: 'miguel', words: [211.88, 213.31] },
      { start: 213.89, end: 215.31, text: "Salamat, hijo...", speaker: 'tatay', words: [213.89, 214.69] },
      { start: 215.31, end: 217.58, text: "sapat na marinig ko iyan.", speaker: 'tatay', words: [215.31, 215.79, 216.02, 216.74, 216.97] },
      { start: 219.09, end: 221.11, text: "Nang sumunod na taon,", speaker: null, words: [219.09, 219.41, 220.23, 220.49] },
      { start: 221.11, end: 224.39, text: "kapansin-pansin na ang panghihina ng", speaker: null, words: [221.11, 222.54, 222.80, 223.09, 224.20] },
      { start: 224.39, end: 227.27, text: "matanda. Mahina na ang boses", speaker: null, words: [224.39, 225.39, 226.17, 226.43, 226.72] },
      { start: 227.27, end: 229.65, text: "niya, mabagal ang lakad,", speaker: null, words: [227.27, 227.89, 228.71, 229.00] },
      { start: 229.65, end: 231.80, text: "pero hindi pa rin siya", speaker: null, words: [229.65, 230.17, 230.73, 230.99, 231.28] },
      { start: 231.80, end: 233.93, text: "pumalya sa pagdating.", speaker: null, words: [231.80, 232.61, 232.88] },
      { start: 235.05, end: 236.84, text: "Tay, mainit po kayo.", speaker: 'miguel', words: [235.05, 235.38, 236.03, 236.25] },
      { start: 236.84, end: 238.63, text: "Tatawagin ko na po ang", speaker: 'miguel', words: [236.84, 237.74, 237.95, 238.17, 238.39] },
      { start: 238.63, end: 241.14, text: "clinic ng parokya para matingnan", speaker: 'miguel', words: [238.63, 239.12, 239.29, 239.97, 240.41] },
      { start: 241.14, end: 241.73, text: "kayo.", speaker: 'miguel', words: [241.14] },
      { start: 241.73, end: 243.08, text: "Huwag na, hijo.", speaker: 'tatay', words: [241.73, 242.19, 242.49] },
      { start: 243.08, end: 244.37, text: "Pagod lang ako.", speaker: 'tatay', words: [243.08, 243.54, 243.81] },
      { start: 244.37, end: 246.17, text: "Samahan mo na lang ako", speaker: 'tatay', words: [244.37, 245.05, 245.27, 245.49, 245.76] },
      { start: 246.17, end: 248.14, text: "dito nang ilang minuto.", speaker: 'tatay', words: [246.17, 246.60, 246.88, 247.34] },
      { start: 248.14, end: 250.43, text: "Kuwentuhan mo ako tungkol sa", speaker: 'tatay', words: [248.14, 249.07, 249.29, 249.70, 250.21] },
      { start: 250.43, end: 251.45, text: "koro niyo.", speaker: 'tatay', words: [250.43, 250.87] },
      { start: 251.45, end: 253.47, text: "Hindi pa pala natin alam", speaker: 'tatay', words: [251.45, 251.92, 252.13, 252.57, 253.03] },
      { start: 253.47, end: 255.52, text: "ang pangalan ng isa't isa,", speaker: 'tatay', words: [253.47, 253.71, 254.42, 254.59, 255.02] },
      { start: 255.52, end: 256.76, text: "pero alam mo...", speaker: 'tatay', words: [255.52, 255.95, 256.39] },
      { start: 256.76, end: 259.51, text: "ikaw ang pinakamagandang Pasko sa", speaker: 'tatay', words: [256.76, 257.19, 257.44, 258.83, 259.29] },
      { start: 259.51, end: 260.34, text: "buhay ko.", speaker: 'tatay', words: [259.51, 259.97] },
      { start: 260.34, end: 262.25, text: "Tay, bukas po balik kayo", speaker: 'miguel', words: [260.34, 260.67, 261.13, 261.35, 261.81] },
      { start: 262.25, end: 264.33, text: "ha. Maghahanda po ako ng", speaker: 'miguel', words: [262.25, 262.61, 263.54, 263.76, 264.17] },
      { start: 264.33, end: 266.33, text: "mas masarap na bibingka.", speaker: 'miguel', words: [264.33, 264.58, 265.26, 265.48] },
      { start: 266.33, end: 268.61, text: "Maligayang Pasko, Miguel.", speaker: 'tatay', words: [266.33, 267.26, 267.81] },
      { start: 268.61, end: 271.06, text: "Ingatan mo palagi ang sarili", speaker: 'tatay', words: [268.61, 269.29, 269.51, 270.16, 270.41] },
      { start: 271.06, end: 271.43, text: "mo.", speaker: 'tatay', words: [271.06] },
      { start: 273.12, end: 275.92, text: "Dumating ang sumunod na bisperas", speaker: null, words: [273.12, 273.89, 274.16, 274.90, 275.14] },
      { start: 275.92, end: 276.77, text: "ng Pasko.", speaker: null, words: [275.92, 276.10] },
      { start: 276.77, end: 279.45, text: "Naghanda si Miguel ng dalawang", speaker: null, words: [276.77, 277.54, 277.78, 278.49, 278.67] },
      { start: 279.45, end: 281.65, text: "tasang mainit na kape at", speaker: null, words: [279.45, 279.98, 280.70, 280.93, 281.41] },
      { start: 281.65, end: 283.54, text: "mainit na bibingka.", speaker: null, words: [281.65, 282.37, 282.60] },
      { start: 283.54, end: 286.01, text: "Naghintay siya nang naghintay,", speaker: null, words: [283.54, 284.34, 284.82, 285.11] },
      { start: 286.01, end: 288.43, text: "pero bakante na ang hagdan.", speaker: null, words: [286.01, 286.48, 287.23, 287.47, 287.73] },
      { start: 288.43, end: 290.63, text: "Nang isasara na niya ang", speaker: null, words: [288.43, 288.73, 289.65, 289.89, 290.37] },
      { start: 290.63, end: 292.96, text: "malaking pinto ng simbahan,", speaker: null, words: [290.63, 291.41, 291.91, 292.09] },
      { start: 292.96, end: 295.52, text: "napansin niya ang isang lumang", speaker: null, words: [292.96, 293.73, 294.21, 294.48, 294.98] },
      { start: 295.52, end: 298.23, text: "sobre na maingat na ipinatong", speaker: null, words: [295.52, 296.02, 296.26, 297.00, 297.24] },
      { start: 298.23, end: 300.37, text: "sa ilalim ng tuyong bato", speaker: null, words: [298.23, 298.46, 299.18, 299.36, 299.89] },
      { start: 300.37, end: 302.08, text: "sa mismong baitang.", speaker: null, words: [300.37, 300.61, 301.17] },
      { start: 303.39, end: 306.32, text: "Anak, noong gabing iniwan kita", speaker: 'tatay', words: [303.39, 303.98, 304.51, 305.07, 305.82] },
      { start: 306.32, end: 307.72, text: "sa pintong ito,", speaker: 'tatay', words: [306.32, 306.57, 307.16] },
      { start: 307.72, end: 310.22, text: "umuulan din nang malakas.", speaker: 'tatay', words: [307.72, 308.69, 308.97, 309.28] },
      { start: 310.22, end: 312.34, text: "Wala na ang iyong ina,", speaker: 'tatay', words: [310.22, 310.72, 310.97, 311.25, 311.78] },
      { start: 312.34, end: 314.87, text: "at wala akong maibigay sa", speaker: 'tatay', words: [312.34, 312.59, 313.09, 313.62, 314.62] },
      { start: 314.87, end: 318.23, text: "iyo kundi ang pagkakataong mabuhay", speaker: 'tatay', words: [314.87, 315.34, 315.87, 316.14, 317.45] },
      { start: 318.23, end: 319.46, text: "nang maayos.", speaker: 'tatay', words: [318.23, 318.54] },
      { start: 319.46, end: 321.82, text: "Lagi lang akong nasa labas", speaker: 'tatay', words: [319.46, 319.96, 320.27, 320.80, 321.29] },
      { start: 321.82, end: 322.98, text: "bawat Pasko,", speaker: 'tatay', words: [321.82, 322.35] },
      { start: 322.98, end: 326.09, text: "dahil natatakot akong sirain ang", speaker: 'tatay', words: [322.98, 323.50, 324.53, 325.06, 325.81] },
      { start: 326.09, end: 327.88, text: "tahimik mong buhay.", speaker: 'tatay', words: [326.09, 326.87, 327.18] },
      { start: 327.88, end: 330.32, text: "Kaya hindi ako pumasok...", speaker: 'tatay', words: [327.88, 328.37, 328.90, 329.37] },
      { start: 330.32, end: 332.38, text: "dahil sapat na sa akin", speaker: 'tatay', words: [330.32, 330.85, 331.38, 331.63, 331.88] },
      { start: 332.38, end: 334.77, text: "ang makita kang lumaki nang", speaker: 'tatay', words: [332.38, 332.66, 333.40, 333.71, 334.46] },
      { start: 334.77, end: 336.69, text: "mabait at masaya.", speaker: 'tatay', words: [334.77, 335.52, 335.77] },
      { start: 336.69, end: 339.08, text: "Ngayong narinig ko mismo sa", speaker: 'tatay', words: [336.69, 337.28, 338.05, 338.30, 338.83] },
      { start: 339.08, end: 340.83, text: "iyo na hindi ka na", speaker: 'tatay', words: [339.08, 339.55, 339.80, 340.33, 340.58] },
      { start: 340.83, end: 344.17, text: "galit, makakapahinga na si Tatay.", speaker: 'tatay', words: [340.83, 341.45, 342.98, 343.23, 343.48] },
      { start: 344.17, end: 346.77, text: "Maligayang Pasko, Miguel.", speaker: 'tatay', words: [344.17, 345.23, 345.86] },
      { start: 346.77, end: 348.75, text: "Mahal na mahal kita.", speaker: 'tatay', words: [346.77, 347.30, 347.55, 348.08] },
    ];

    // ---- v14 Built-in 512px Procedural PBR Materials (rough vs. shiny) ----
    // --- High-contrast deterministic PBR CanvasTexture Studio (NO Math.random) ---
    function _rng(seed) {
      let a = seed >>> 0;
      return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    function _mkTex(c, rx = 1, ry = 1, isColor = true) {
      const tx = new THREE.CanvasTexture(c);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(rx, ry);
      tx.anisotropy = 4;
      if (isColor) tx.colorSpace = THREE.SRGBColorSpace;
      return tx;
    }

    function makeAdobeMaps(baseHex, rx, ry, seed = 12, rows = 8, cols = 5) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#4e3c2b'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#1d1d1d'; gb.fillRect(0, 0, S, S);
      const bh = S / rows, bw = S / cols;
      const base = new THREE.Color(baseHex);
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * bw + off + 3;
          const y = row * bh + 3;
          const w = bw - 6, h = bh - 6;
          const shade = 0.78 + r() * 0.36;
          const warm = (r() - 0.5) * 0.09;
          const cr = Math.min(255, Math.max(0, Math.round((base.r + warm) * shade * 255)));
          const cg = Math.min(255, Math.max(0, Math.round(base.g * shade * 255)));
          const cbv = Math.min(255, Math.max(0, Math.round((base.b - warm * 0.5) * shade * 255)));
          gd.fillStyle = `rgb(${cr},${cg},${cbv})`;
          gd.fillRect(x, y, w, h);
          gd.fillStyle = 'rgba(255,240,210,0.18)'; gd.fillRect(x, y, w, 4);
          gd.fillStyle = 'rgba(28,16,8,0.24)'; gd.fillRect(x, y + h - 5, w, 5);
          const bval = Math.round(165 + r() * 68);
          gb.fillStyle = `rgb(${bval},${bval},${bval})`; gb.fillRect(x, y, w, h);
          for (let k = 0; k < 30; k++) {
            const px = x + r() * w, py = y + r() * h, pr = 1.2 + r() * 4.0;
            gd.fillStyle = r() > 0.44 ? 'rgba(58,38,22,0.28)' : 'rgba(248,228,192,0.19)';
            gd.beginPath(); gd.arc(px, py, pr, 0, Math.PI * 2); gd.fill();
            gb.fillStyle = r() > 0.5 ? 'rgba(42,42,42,0.48)' : 'rgba(255,255,255,0.24)';
            gb.beginPath(); gb.arc(px, py, pr, 0, Math.PI * 2); gb.fill();
          }
        }
      }
      for (let i = 0; i < 40; i++) {
        const sx = r() * S, sw = 4 + r() * 14, sh = 95 + r() * 270;
        const grad = gd.createLinearGradient(0, 0, 0, sh);
        grad.addColorStop(0, 'rgba(38,30,20,0.30)');
        grad.addColorStop(1, 'rgba(38,30,20,0)');
        gd.fillStyle = grad; gd.fillRect(sx, 0, sw, sh);
      }
      const moss = gd.createLinearGradient(0, S * 0.76, 0, S);
      moss.addColorStop(0, 'rgba(52,64,34,0)');
      moss.addColorStop(1, 'rgba(42,52,25,0.36)');
      gd.fillStyle = moss; gd.fillRect(0, S * 0.76, S, S * 0.24);
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeTerracottaMaps(rx, ry, seed = 33) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#5c2315'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#181818'; gb.fillRect(0, 0, S, S);
      const rows = 8, cols = 10, rh = S / rows, cw = S / cols;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * cw, y = row * rh, v = r();
          const cr = Math.round(158 + v * 52), cg = Math.round(62 + v * 28), cbv = Math.round(42 + v * 18);
          const grad = gd.createLinearGradient(x, 0, x + cw, 0);
          grad.addColorStop(0, `rgb(${Math.round(cr*0.58)},${Math.round(cg*0.55)},${Math.round(cbv*0.55)})`);
          grad.addColorStop(0.42, `rgb(${Math.min(255,cr+22)},${Math.min(255,cg+16)},${Math.min(255,cbv+10)})`);
          grad.addColorStop(1, `rgb(${Math.round(cr*0.52)},${Math.round(cg*0.5)},${Math.round(cbv*0.5)})`);
          gd.fillStyle = grad; gd.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          gd.fillStyle = 'rgba(25,10,5,0.48)'; gd.fillRect(x, y + rh - 5, cw, 5);
          const bg = gb.createLinearGradient(x, 0, x + cw, 0);
          bg.addColorStop(0, '#303030'); bg.addColorStop(0.5, '#f0f0f0'); bg.addColorStop(1, '#303030');
          gb.fillStyle = bg; gb.fillRect(x, y, cw, rh - 3);
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeCobbleMaps(rx, ry, seed = 41) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#383029'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#181818'; gb.fillRect(0, 0, S, S);
      const rows = 8, cols = 6, rh = S / rows, cw = S / cols;
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * cw + off + 3, y = row * rh + 3;
          const w = cw - 6, h = rh - 6;
          const s = 82 + r() * 38;
          gd.fillStyle = `rgb(${Math.round(s*1.06)},${Math.round(s*0.96)},${Math.round(s*0.88)})`;
          gd.beginPath(); gd.roundRect(x, y, w, h, 8); gd.fill();
          gd.fillStyle = 'rgba(255,245,230,0.11)';
          gd.fillRect(x + 4, y + 3, w - 8, 4);
          gd.fillStyle = 'rgba(28,18,12,0.18)';
          gd.fillRect(x + 4, y + h - 6, w - 8, 4);
          for (let k = 0; k < 12; k++) {
            gd.fillStyle = r() > 0.5 ? 'rgba(55,42,32,0.22)' : 'rgba(220,200,175,0.14)';
            gd.beginPath(); gd.arc(x + r() * w, y + r() * h, 1.5 + r() * 3.0, 0, Math.PI * 2); gd.fill();
          }
          const bval = Math.round(165 + r() * 45);
          gb.fillStyle = `rgb(${bval},${bval},${bval})`;
          gb.beginPath(); gb.roundRect(x, y, w, h, 8); gb.fill();
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeSawaliMaps(rx, ry, seed = 261) {
      const S = 256, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#6c4926'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#303030'; gb.fillRect(0, 0, S, S);
      const step = 16;
      for (let y = 0; y < S; y += step) {
        for (let x = 0; x < S; x += step) {
          const v = ((x / step) + (y / step)) % 2 === 0;
          const s = 0.85 + r() * 0.30;
          gd.fillStyle = v ? `rgb(${Math.round(188*s)},${Math.round(142*s)},${Math.round(80*s)})`
                           : `rgb(${Math.round(154*s)},${Math.round(112*s)},${Math.round(58*s)})`;
          gd.fillRect(x + 1, y + 1, step - 2, step - 2);
          gd.fillStyle = 'rgba(40,22,8,0.32)';
          if (v) gd.fillRect(x, y + step - 2, step, 2); else gd.fillRect(x + step - 2, y, 2, step);
          gb.fillStyle = v ? '#e0e0e0' : '#8c8c8c';
          gb.fillRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeNipaMaps(rx, ry, seed = 263) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#5c411e'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#252525'; gb.fillRect(0, 0, S, S);
      for (let tier = 0; tier < 6; tier++) {
        const ty = tier * (S / 6);
        gd.fillStyle = 'rgba(28,16,6,0.58)'; gd.fillRect(0, ty + S / 6 - 10, S, 10);
        for (let i = 0; i < 165; i++) {
          const sx = r() * S, len = (S / 6) * (0.85 + r() * 0.25), v = r();
          gd.strokeStyle = v > 0.5 ? 'rgba(186,142,72,0.84)' : 'rgba(118,84,36,0.86)';
          gd.lineWidth = 2.0 + r() * 2.2;
          gd.beginPath(); gd.moveTo(sx, ty); gd.lineTo(sx + (r() - 0.5) * 14, ty + len); gd.stroke();
          gb.strokeStyle = v > 0.5 ? '#dcdcdc' : '#707070';
          gb.lineWidth = 2.2;
          gb.beginPath(); gb.moveTo(sx, ty); gb.lineTo(sx + (r() - 0.5) * 10, ty + len); gb.stroke();
        }
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeSoilMaps(rx, ry, seed = 201) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#7b5937'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
      const edgeL = gd.createLinearGradient(0, 0, S * 0.22, 0);
      edgeL.addColorStop(0, 'rgba(40,26,14,0.54)'); edgeL.addColorStop(1, 'rgba(40,26,14,0)');
      gd.fillStyle = edgeL; gd.fillRect(0, 0, S * 0.22, S);
      const edgeR = gd.createLinearGradient(S, 0, S * 0.78, 0);
      edgeR.addColorStop(0, 'rgba(40,26,14,0.54)'); edgeR.addColorStop(1, 'rgba(40,26,14,0)');
      gd.fillStyle = edgeR; gd.fillRect(S * 0.78, 0, S * 0.22, S);
      for (let i = 0; i < 680; i++) {
        const x = r() * S, y = r() * S, sz = 1.5 + r() * 6.5, t = r();
        gd.fillStyle = t < 0.45 ? 'rgba(82,56,32,0.48)' : (t < 0.85 ? 'rgba(168,132,90,0.36)' : 'rgba(198,170,126,0.40)');
        gd.beginPath(); gd.ellipse(x, y, sz, sz * 0.65, r() * Math.PI, 0, Math.PI * 2); gd.fill();
        gb.fillStyle = t < 0.5 ? '#464646' : '#cacaca';
        gb.beginPath(); gb.ellipse(x, y, sz, sz * 0.65, 0, 0, Math.PI * 2); gb.fill();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makeGrassMaps(rx, ry, seed = 67) {
      const S = 512, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#3b6428'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#606060'; gb.fillRect(0, 0, S, S);
      for (let i = 0; i < 1450; i++) {
        const x = r() * S, y = r() * S, h = 6 + r() * 18, v = r();
        gd.strokeStyle = v < 0.35 ? '#2d5120' : (v < 0.72 ? '#548636' : '#85a844');
        gd.lineWidth = 1.6 + r() * 2.0;
        gd.beginPath(); gd.moveTo(x, y); gd.lineTo(x + (r() - 0.5) * 9, y - h); gd.stroke();
        gb.strokeStyle = v > 0.5 ? '#dcdcdc' : '#404040';
        gb.lineWidth = 1.8;
        gb.beginPath(); gb.moveTo(x, y); gb.lineTo(x + (r() - 0.5) * 7, y - h); gb.stroke();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makePalmBarkMaps(rx, ry, seed = 243) {
      const S = 256, r = _rng(seed);
      const cd = document.createElement('canvas'); cd.width = cd.height = S; const gd = cd.getContext('2d');
      const cb = document.createElement('canvas'); cb.width = cb.height = S; const gb = cb.getContext('2d');
      gd.fillStyle = '#684c35'; gd.fillRect(0, 0, S, S);
      gb.fillStyle = '#808080'; gb.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 20) {
        gd.fillStyle = 'rgba(34,22,12,0.55)'; gd.fillRect(0, y, S, 5);
        gd.fillStyle = 'rgba(155,120,86,0.34)'; gd.fillRect(0, y + 5, S, 6);
        gb.fillStyle = '#252525'; gb.fillRect(0, y, S, 5);
        gb.fillStyle = '#dedede'; gb.fillRect(0, y + 5, S, 7);
      }
      for (let i = 0; i < 180; i++) {
        const x = r() * S;
        gd.strokeStyle = 'rgba(40,26,14,0.22)'; gd.lineWidth = 1.5;
        gd.beginPath(); gd.moveTo(x, 0); gd.lineTo(x + (r() - 0.5) * 6, S); gd.stroke();
      }
      return { map: _mkTex(cd, rx, ry, true), bumpMap: _mkTex(cb, rx, ry, false) };
    }

    function makePalmFrondTexture() {
      const W = 512, H = 220;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.clearRect(0, 0, W, H);
      const cy = H * 0.5;
      g.strokeStyle = '#5f7d2b'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(4, cy); g.quadraticCurveTo(W * 0.55, cy - 10, W - 8, cy + 6); g.stroke();
      const n = 28;
      for (let i = 1; i < n; i++) {
        const u = i / n;
        const bx = 10 + u * (W - 20);
        const by = cy - Math.sin(u * Math.PI) * 6;
        const span = Math.sin(Math.pow(u, 0.68) * Math.PI) * (H * 0.48);
        for (const side of [-1, 1]) {
          g.fillStyle = (i % 2 === 0) ? '#25581e' : '#3a7528';
          g.beginPath();
          g.moveTo(bx - 7, by);
          g.quadraticCurveTo(bx + 16, by + side * span * 0.52, bx + 42, by + side * span);
          g.quadraticCurveTo(bx + 18, by + side * span * 0.66, bx + 11, by);
          g.closePath();
          g.fill();
        }
      }
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 4;
      return tx;
    }

    const adobeMaps  = makeAdobeMaps('#cfa978', 3, 2, 12, 8, 5);
    const towerMaps  = makeAdobeMaps('#c3996b', 1.4, 3.6, 19, 10, 2);
    const roofMaps   = makeTerracottaMaps(4, 2, 33);
    const cobbleMaps = makeCobbleMaps(5, 4, 41);

    const matAdobe      = new THREE.MeshStandardMaterial({ map: adobeMaps.map, bumpMap: adobeMaps.bumpMap, bumpScale: 0.24, roughness: 0.95, metalness: 0.02, color: '#d8c3a5' });
    const matTower      = new THREE.MeshStandardMaterial({ map: towerMaps.map, bumpMap: towerMaps.bumpMap, bumpScale: 0.14, roughness: 0.90, metalness: 0.04 });
    const matTrimStone  = roughMat('#b59c7c', { kind: 'stone', seed: 25, repeat: [3, 3], roughness: 0.93, bumpScale: 0.18 });
    const matRoof       = new THREE.MeshStandardMaterial({ map: roofMaps.map, bumpMap: roofMaps.bumpMap, bumpScale: 0.16, roughness: 0.82, metalness: 0.06 });
    const matCobble     = new THREE.MeshStandardMaterial({ map: cobbleMaps.map, bumpMap: cobbleMaps.bumpMap, bumpScale: 0.12, roughness: 0.92, metalness: 0.05 });
    const matWood       = roughMat('#6f3e22', { kind: 'wood', seed: 55, repeat: [1, 1], roughness: 0.62, bumpScale: 0.05 });
    const matBamboo     = roughMat('#dfb16a', { kind: 'wood', seed: 61, repeat: [1, 1], roughness: 0.72, bumpScale: 0.04 });
    const grassMapsMain = makeGrassMaps(6, 5, 67);
    const matField      = new THREE.MeshStandardMaterial({ map: grassMapsMain.map, bumpMap: grassMapsMain.bumpMap, bumpScale: 0.10, roughness: 0.94, metalness: 0.02 });
    const matTerracotta = roughMat('#be5634', { kind: 'plaster', seed: 73, repeat: [1, 1], roughness: 0.88, bumpScale: 0.05 });
    const matPurpleRice = roughMat('#7c3d7c', { kind: 'fabric', seed: 79, repeat: [1, 1], roughness: 0.72, bumpScale: 0.03 });

    const matShinyBrass = shinyMat('#f2c14e', { kind: 'metal', seed: 83, roughness: 0.16, metalness: 0.88, emissive: '#6e4908', emissiveIntensity: 0.16 });
    const matShinySteel = shinyMat('#dce4ec', { kind: 'metal', seed: 89, roughness: 0.14, metalness: 0.92 });
    const matBananaLeaf = shinyMat('#3e8538', { kind: 'plastic', seed: 95, roughness: 0.26, metalness: 0.06 });
    const matGlass      = shinyMat('#3b6ca8', { kind: 'tile', seed: 101, repeat: [2, 3], roughness: 0.14, metalness: 0.30, emissive: '#2c4c7d', emissiveIntensity: 0.32 });

    function pbrBox(w, h, d, mat, x, y, z, ink = 0.010) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (ink) outlinePBR(m, ink); else { m.castShadow = m.receiveShadow = true; }
      return m;
    }
    function pbrCyl(rt, rb, h, seg, mat, x, y, z, ink = 0.008) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      if (ink) outlinePBR(m, ink); else { m.castShadow = m.receiveShadow = true; }
      return m;
    }

    function makeParol3D(x, y, z, sc = 0.58, starCol = '#e64b3c', coreCol = '#ffe066') {
      const root = new THREE.Group();
      root.position.set(x, y, z); root.scale.setScalar(sc);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.90, 8), matWood);
      cord.position.set(0, 0.96, 0); outlinePBR(cord, 0.005); root.add(cord);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.048, 12, 32), matBamboo);
      outlinePBR(ring, 0.012); root.add(ring);
      const backing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.59, 0.59, 0.05, 24),
        shinyMat('#fff3cf', { kind: 'ceramic', seed: 109, roughness: 0.16, metalness: 0.12, emissive: '#ffcf6b', emissiveIntensity: 0.38 })
      );
      backing.rotation.x = Math.PI / 2; root.add(backing);
      const shape = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 0.60 : 0.25, a = -Math.PI / 2 + i * (Math.PI / 5);
        if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
      const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.035, bevelSegments: 3 });
      starGeo.center();
      const starMesh = new THREE.Mesh(starGeo, shinyMat(starCol, { kind: 'plastic', seed: 115, roughness: 0.15, metalness: 0.20, emissive: starCol, emissiveIntensity: 0.30 }));
      outlinePBR(starMesh, 0.014); root.add(starMesh);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 16), matShinyBrass);
      core.scale.set(1, 1, 0.85); core.position.z = 0.095; outlinePBR(core, 0.010); root.add(core);
      const coreBack = core.clone(); coreBack.position.z = -0.095; root.add(coreBack);
      // Soft v14 glow sprite (NO floating dust)
      const glow = makeGlowSprite('#ffd980', 1.65, 0.36); glow.position.z = 0.18; root.add(glow);
      const tasselGroup = new THREE.Group(); tasselGroup.position.set(0, -0.60, 0);
      const matTassel = roughMat(coreCol, { kind: 'fabric', seed: 121, roughness: 0.55, emissive: '#b57b10', emissiveIntensity: 0.18 });
      for (const sx of [-0.25, 0.25]) {
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), matWood);
        str.position.set(sx, -0.13, 0); tasselGroup.add(str);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 12), matShinyBrass);
        collar.position.set(sx, -0.24, 0); outlinePBR(collar, 0.006); tasselGroup.add(collar);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.30, 12), matTassel);
        cone.position.set(sx, -0.37, 0); outlinePBR(cone, 0.010); tasselGroup.add(cone);
      }
      root.add(tasselGroup); root.userData.tassels = tasselGroup;
      return root;
    }


    // Helper: subtle painted/engraved wall watermark (@kwentonijeng)
    function makeWallWatermark(text, w, h, color, opacity, bgHex) {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 128;
      const cx = cv.getContext('2d');
      cx.clearRect(0, 0, cv.width, cv.height);
      if (bgHex) {
        cx.fillStyle = bgHex;
        cx.fillRect(10, 14, cv.width - 20, cv.height - 28);
        cx.strokeStyle = color;
        cx.lineWidth = 4;
        cx.strokeRect(18, 22, cv.width - 36, cv.height - 44);
      }
      cx.globalAlpha = opacity;
      cx.font = 'bold 52px Georgia, serif';
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillStyle = color;
      cx.fillText(text, cv.width / 2, cv.height / 2 + 2);
      const tx = new THREE.CanvasTexture(cv);
      tx.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false });
      return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    }

    // Helper: brass cross necklace sprite/3D charm on Miguel's chest
    function makeCrossCharm() {
      const g = new THREE.Group();
      const mat = matShinyBrass;
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.145, 0.018), mat);
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.030, 0.018), mat);
      h.position.y = 0.025;
      g.add(v); g.add(h);
      const glow = makeGlowSprite('#ffe082', 0.28, 0.42);
      glow.position.z = 0.03;
      g.add(glow);
      return g;
    }

    // Helper: worn brown envelope (Tatay's letter & photo prop)
    function makeEnvelope(w = 0.34, h = 0.22) {
      const g = new THREE.Group();
      const matEnv = roughMat('#b58958', { kind: 'plaster', seed: 412 });
      const body = pbrBox(w, h, 0.025, matEnv, 0, 0, 0, 0.005);
      g.add(body);
      // Flap line
      const flap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.015, 0.030), roughMat('#8c653a', { kind: 'wood', seed: 413 }));
      flap.position.set(0, h * 0.12, 0.004);
      g.add(flap);
      // Small faded baby photo sticking out slightly during reveal
      const photo = new THREE.Group();
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.012), new THREE.MeshBasicMaterial({ color: '#efe3c6' }));
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
      const cx = cv.getContext('2d');
      cx.fillStyle = '#efe3c6'; cx.fillRect(0, 0, 128, 160);
      cx.fillStyle = '#5e4b39'; cx.fillRect(10, 10, 108, 118);
      // Baby silhouette in blanket
      cx.fillStyle = '#e5d5b5'; cx.beginPath(); cx.ellipse(64, 86, 32, 26, 0, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = '#c89a78'; cx.beginPath(); cx.arc(64, 58, 18, 0, Math.PI * 2); cx.fill();
      // Tiny brass cross beside baby
      cx.fillStyle = '#d4a644'; cx.fillRect(92, 82, 5, 22); cx.fillRect(86, 88, 17, 5);
      cx.fillStyle = '#4a3525'; cx.font = 'bold 12px Georgia, serif'; cx.textAlign = 'center'; cx.fillText('DIS. 24', 64, 145);
      const ptx = new THREE.CanvasTexture(cv); ptx.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.31), new THREE.MeshBasicMaterial({ map: ptx }));
      face.position.z = 0.008;
      photo.add(card); photo.add(face);
      photo.position.set(0, 0.02, 0.02);
      photo.visible = false;
      g.add(photo);
      g.userData.photo = photo;
      return g;
    }

    // Helper: warm coffee cup + bibingka plate
    function makeCoffeeAndBibingka() {
      const g = new THREE.Group();
      const matCup = shinyMat('#f4ead6', { kind: 'ceramic', seed: 501, roughness: 0.18 });
      const matCoffee = shinyMat('#3b2214', { kind: 'plastic', seed: 502, roughness: 0.12 });
      for (const cx of [-0.18, 0.18]) {
        const cup = pbrCyl(0.068, 0.056, 0.14, 12, matCup, cx, 0.07, 0, 0.004);
        const top = new THREE.Mesh(new THREE.CircleGeometry(0.058, 12), matCoffee);
        top.rotation.x = -Math.PI / 2; top.position.set(cx, 0.142, 0);
        g.add(cup); g.add(top);
      }
      // Bibingka on banana leaf plate
      const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.20, 0.025, 16), roughMat('#3d7a3d', { kind: 'fabric', seed: 503 }));
      leaf.position.set(0, 0.015, 0.24); g.add(leaf);
      const cake = pbrCyl(0.16, 0.15, 0.065, 14, roughMat('#e3b448', { kind: 'plaster', seed: 504 }), 0, 0.06, 0.24, 0.004);
      g.add(cake);
      return g;
    }

    // =========================================================================
    // MAIN SCENE: COLONIAL CHURCH + HOLLOW 3D INTERIOR + TOWN + STARRY SKY
    // =========================================================================
    const churchScene = new THREE.Scene();
    applyMood(churchScene, 'rainyNight');

    // Deep starry sky backdrop dome for drone intro & outro
    const starGroup = new THREE.Group();
    const starMat = new THREE.MeshBasicMaterial({ color: '#fff8dc' });
    const srng = _rng(20261224);
    for (let i = 0; i < 140; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.06 + srng() * 0.09, 6, 6), starMat);
      const theta = srng() * Math.PI * 2;
      const phi = 0.12 + srng() * 0.92;
      const R = 28 + srng() * 14;
      s.position.set(Math.cos(theta) * Math.sin(phi) * R, 6 + Math.cos(phi) * R * 0.55, -Math.abs(Math.sin(theta) * Math.sin(phi) * R) + 6);
      starGroup.add(s);
    }
    churchScene.add(starGroup);

    // =====================================================================
    // RICH PHILIPPINE COLONIAL TOWN & PLAZA (Bahay na Bato, Trees, Palms,
    // Lampposts, Benches, Hedges & Festive String Lights for Drone Intro!)
    // =====================================================================
    const matWinWarm = new THREE.MeshBasicMaterial({ color: '#ffd172' });
    const matBark = roughMat('#5a402f', { kind: 'wood', seed: 811 });
    const matLeafDark = roughMat('#20482a', { kind: 'fabric', seed: 812 });
    const matLeafMid = roughMat('#2f6636', { kind: 'fabric', seed: 813 });
    const matLeafHi = roughMat('#478042', { kind: 'fabric', seed: 814 });
    const matStoneBase = roughMat('#8e8579', { kind: 'stone', seed: 815 });
    const matDarkWoodWall = roughMat('#593b28', { kind: 'wood', seed: 816 });
    const matHouseRoof = roughMat('#7c3424', { kind: 'brick', seed: 817 });
    const matIron = shinyMat('#22242c', { kind: 'metal', seed: 818, roughness: 0.32 });

    // Helper: detailed 2-story Philippine Bahay na Bato colonial house
    function makeBahayNaBato(x, z, w, d, rotY, seed, hasAwning) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      // Ground floor stone base
      const h1 = 1.95;
      g.add(pbrBox(w, h1, d, matStoneBase, 0, h1 * 0.5, 0, 0.012));
      // Ground floor wooden double door + warm side window
      g.add(pbrBox(0.95, 1.45, 0.12, matWood, 0, 0.72, d * 0.5 + 0.02, 0.008));
      const gw = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.68), matWinWarm);
      gw.position.set(w * 0.28, 1.05, d * 0.5 + 0.04); g.add(gw);
      const glg = makeGlowSprite('#ffcf75', 1.25, 0.36); glg.position.set(w * 0.28, 1.05, d * 0.5 + 0.18); g.add(glg);
      // Optional colorful sari-sari awning
      if (hasAwning) {
        const aw = pbrBox(w * 0.88, 0.12, 0.95, roughMat('#a83c32', { kind: 'fabric', seed: seed + 1 }), 0, 1.72, d * 0.5 + 0.44, 0.008);
        aw.rotation.x = 0.24; g.add(aw);
      }
      // Overhanging 2nd floor dark timber story
      const h2 = 1.90, w2 = w + 0.36, d2 = d + 0.36;
      g.add(pbrBox(w2, h2, d2, matDarkWoodWall, 0, h1 + h2 * 0.5, 0, 0.012));
      // Trim cornice between floors
      g.add(pbrBox(w2 + 0.12, 0.14, d2 + 0.12, matTrimStone, 0, h1, 0, 0.008));
      // Warm glowing capiz windows across upper floor
      const nWin = w > 4.2 ? 3 : 2;
      for (let i = 0; i < nWin; i++) {
        const wx = -w2 * 0.30 + (nWin === 1 ? 0 : i * (w2 * 0.60 / (nWin - 1)));
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.88), matWinWarm);
        win.position.set(wx, h1 + 1.02, d2 * 0.5 + 0.04); g.add(win);
        // Wooden mullion bars
        g.add(pbrBox(0.72, 0.08, 0.08, matTrimStone, wx, h1 + 1.48, d2 * 0.5 + 0.05, 0.004));
        g.add(pbrBox(0.72, 0.08, 0.08, matTrimStone, wx, h1 + 0.56, d2 * 0.5 + 0.05, 0.004));
        g.add(pbrBox(0.05, 0.90, 0.06, matBark, wx, h1 + 1.02, d2 * 0.5 + 0.06, 0.002));
        const wg = makeGlowSprite('#ffd27a', 1.4, 0.34); wg.position.set(wx, h1 + 1.02, d2 * 0.5 + 0.22); g.add(wg);
      }
      // Pitched terracotta hip/gable roof
      const rCone = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w2, d2) * 0.78, 1.85, 4), matHouseRoof);
      rCone.rotation.y = Math.PI / 4;
      rCone.scale.set(w2 / Math.max(w2, d2) * 1.12, 1.0, d2 / Math.max(w2, d2) * 1.12);
      rCone.position.set(0, h1 + h2 + 0.90, 0);
      outlinePBR(rCone, 0.012);
      g.add(rCone);
      // Small hanging Christmas parol on the front balcony
      const hp = makeParol3D(0, h1 + 0.98, d2 * 0.5 + 0.28, 0.42, seed % 2 === 0 ? '#e64b3c' : '#3ab5a8', '#ffe066');
      g.add(hp);
      churchScene.add(g);
    }

    // Helper: lush layered Acacia / Narra plaza tree (NO Math.random!)
    function makePlazaTree(x, z, sc, seed) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const r = _rng(seed);
      // Slightly tapered trunk with buttress roots
      const th = 2.45 * sc;
      g.add(pbrCyl(0.18 * sc, 0.30 * sc, th, 9, matBark, 0, th * 0.5, 0, 0.010));
      // Angled secondary branches
      for (const [bx, bz, rx, rz] of [[-0.45, 0.22, 0.32, 0.52], [0.42, -0.18, -0.26, -0.48], [0.05, 0.38, 0.44, -0.10]]) {
        const br = pbrCyl(0.08 * sc, 0.13 * sc, 1.25 * sc, 7, matBark, bx * sc, th * 0.92, bz * sc, 0.006);
        br.rotation.set(rx, 0, rz);
        g.add(br);
      }
      // Multi-cluster rounded lush foliage canopy
      const puffs = [
        [0, th + 0.85 * sc, 0, 1.15, matLeafMid],
        [-0.85 * sc, th + 0.55 * sc, 0.30 * sc, 0.85, matLeafDark],
        [0.88 * sc, th + 0.50 * sc, -0.25 * sc, 0.88, matLeafDark],
        [-0.35 * sc, th + 1.18 * sc, -0.45 * sc, 0.78, matLeafHi],
        [0.42 * sc, th + 1.12 * sc, 0.42 * sc, 0.75, matLeafHi],
        [0.05 * sc, th + 0.62 * sc, -0.78 * sc, 0.72, matLeafDark],
        [0.0, th + 0.60 * sc, 0.78 * sc, 0.74, matLeafMid],
      ];
      for (const [px, py, pz, pr, pm] of puffs) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(pr * sc * (0.94 + r() * 0.12), 1), pm);
        puff.position.set(px, py, pz);
        puff.scale.set(1.12, 0.78, 1.08);
        outlinePBR(puff, 0.012);
        g.add(puff);
      }
      churchScene.add(g);
    }

    // Helper: curved tropical coconut palm peeking around the churchyard
    function makePalmTree(x, z, h, leanX, seed) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const segs = 7;
      for (let i = 0; i < segs; i++) {
        const k = i / segs;
        const px = leanX * k * k;
        const py = (i + 0.5) * (h / segs);
        const seg = pbrCyl((0.14 - k * 0.05), (0.16 - k * 0.05), h / segs + 0.08, 7, matBark, px, py, 0, 0.006);
        seg.rotation.z = -leanX * k * 0.25;
        g.add(seg);
      }
      const topX = leanX, topY = h;
      // Arched palm fronds
      const r = _rng(seed);
      for (let f = 0; f < 7; f++) {
        const ang = (f / 7) * Math.PI * 2 + r() * 0.25;
        const frond = new THREE.Group();
        frond.position.set(topX, topY, 0);
        frond.rotation.y = ang;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 2.05), f % 2 === 0 ? matLeafMid : matLeafHi);
        blade.position.set(0, -0.18, 0.98);
        blade.rotation.x = 0.38 + r() * 0.12;
        outlinePBR(blade, 0.008);
        frond.add(blade);
        g.add(frond);
      }
      churchScene.add(g);
    }

    // Helper: vintage colonial wrought-iron plaza lamppost
    function makePlazaLamp(x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.add(pbrCyl(0.11, 0.19, 0.42, 8, matIron, 0, 0.21, 0, 0.008));
      g.add(pbrCyl(0.055, 0.075, 2.65, 8, matIron, 0, 1.72, 0, 0.006));
      // Warm lantern cage & cap
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe18f' }));
      bulb.position.set(0, 3.16, 0); g.add(bulb);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.20, 6), matIron);
      cap.position.set(0, 3.38, 0); outlinePBR(cap, 0.006); g.add(cap);
      const gl = makeGlowSprite('#ffd275', 1.45, 0.34);
      gl.position.set(0, 3.16, 0); g.add(gl);
      const pl = new THREE.PointLight('#ffca6e', 1.20, 6.2);
      pl.position.set(0, 3.05, 0); g.add(pl);
      churchScene.add(g);
    }

    // Helper: wooden plaza bench + stone-rimmed hedge box
    function makePlazaBench(x, z, rotY) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      g.add(pbrBox(1.45, 0.08, 0.42, matDarkWoodWall, 0, 0.44, 0, 0.006));
      g.add(pbrBox(1.45, 0.36, 0.07, matDarkWoodWall, 0, 0.68, -0.18, 0.006));
      for (const lx of [-0.58, 0.58]) {
        g.add(pbrBox(0.09, 0.44, 0.36, matIron, lx, 0.22, 0, 0.005));
      }
      churchScene.add(g);
    }

    function makeHedgeBed(x, z, w, d) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.add(pbrBox(w, 0.26, d, matTrimStone, 0, 0.13, 0, 0.008));
      const r = _rng(Math.floor(Math.abs(x * 100 + z * 10)));
      const count = Math.max(2, Math.floor(w / 0.85));
      for (let i = 0; i < count; i++) {
        const hx = -w * 0.38 + (count === 1 ? 0 : i * (w * 0.76 / (count - 1)));
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 + r() * 0.12, 1), i % 2 === 0 ? matLeafMid : matLeafDark);
        bush.position.set(hx, 0.50, 0);
        bush.scale.set(1.18, 0.78, 0.92);
        outlinePBR(bush, 0.009);
        g.add(bush);
      }
      churchScene.add(g);
    }

    // Place surrounding Philippine Bahay na Bato houses (left, right, rear-flanks!)
    makeBahayNaBato(-8.6,  1.2, 4.4, 3.4,  Math.PI * 0.38, 901, true);
    makeBahayNaBato(-9.2, -4.8, 4.8, 3.8,  Math.PI * 0.18, 902, false);
    makeBahayNaBato( 8.6,  1.4, 4.6, 3.6, -Math.PI * 0.38, 903, true);
    makeBahayNaBato( 9.4, -4.6, 4.6, 3.6, -Math.PI * 0.18, 904, false);
    makeBahayNaBato(-7.2, -10.8, 5.2, 3.6, 0.08, 905, false);
    makeBahayNaBato( 7.6, -10.6, 5.0, 3.6, -0.08, 906, false);

    // Lush acacia trees & coconut palms framing the church & plaza!
    makePlazaTree(-5.6,  2.6, 1.15, 701);
    makePlazaTree( 5.8,  2.4, 1.18, 702);
    makePlazaTree(-6.4, -2.6, 1.02, 703);
    makePlazaTree( 6.2, -2.4, 1.05, 704);
    makePalmTree(-4.8, -6.2, 5.8, -0.7, 711);
    makePalmTree( 4.9, -5.8, 6.2,  0.8, 712);
    makePalmTree( 5.6,  0.4, 5.2,  0.5, 713);

    // Plaza lampposts, hedges & wooden benches framing the walkway to the church steps
    makePlazaLamp(-3.4,  2.4);
    makePlazaLamp( 3.4,  2.4);
    makePlazaLamp(-3.6, -0.2);
    makePlazaLamp( 3.6, -0.2);
    makeHedgeBed(-3.6, -1.65, 1.8, 0.9);
    makeHedgeBed( 3.6, -1.65, 1.8, 0.9);
    makePlazaBench(-4.3,  1.2,  0.48);
    makePlazaBench( 4.3,  1.2, -0.48);

    // Festive overhead warm string lights draping from bell tower & plaza lampposts!
    function makeStringLights(pA, pB, count, sag) {
      const matWire = new THREE.LineBasicMaterial({ color: '#2b242c' });
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const k = i / 14;
        const y = pA[1] + (pB[1] - pA[1]) * k - Math.sin(k * Math.PI) * sag;
        pts.push(new THREE.Vector3(pA[0] + (pB[0] - pA[0]) * k, y, pA[2] + (pB[2] - pA[2]) * k));
      }
      churchScene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), matWire));
      const bulbColors = ['#ffe394', '#ffd078', '#fff0be', '#ffb973'];
      const matSocket = new THREE.MeshStandardMaterial({ color: '#262028', roughness: 0.65, metalness: 0.5 });
      for (let i = 1; i < count; i++) {
        const k = i / count;
        const bx = pA[0] + (pB[0] - pA[0]) * k;
        const by = pA[1] + (pB[1] - pA[1]) * k - Math.sin(k * Math.PI) * sag;
        const bz = pA[2] + (pB[2] - pA[2]) * k;
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.032, 8), matSocket);
        sock.position.set(bx, by - 0.018, bz); churchScene.add(sock);
        const col = bulbColors[i % bulbColors.length];
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.5, roughness: 0.18 }));
        b.scale.set(1.0, 1.22, 1.0);
        b.position.set(bx, by - 0.052, bz); churchScene.add(b);
        const g = makeGlowSprite('#ffd478', 0.16, 0.46);
        g.position.set(bx, by - 0.052, bz); churchScene.add(g);
      }
    }
    makeStringLights([-3.6, 4.25,  0.5], [3.6, 4.25,  0.5], 13, 0.34);
    makeStringLights([-3.4, 3.92,  2.6], [3.4, 3.92,  2.6], 13, 0.40);
    makeStringLights([-3.6, 4.25,  0.5], [-3.4, 3.92,  2.6], 7, 0.24);
    makeStringLights([ 3.6, 4.25,  0.5], [ 3.4, 3.92,  2.6], 7, 0.24);

    // Wet stone plaza pavers + colonial church steps
    const plazaMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 30), matCobble);
    plazaMesh.rotation.x = -Math.PI / 2; plazaMesh.receiveShadow = true; churchScene.add(plazaMesh);
    churchScene.add(pbrBox(5.6, 0.14, 1.80, matTrimStone, 0, 0.07, -1.42, 0.010));
    churchScene.add(pbrBox(3.6, 0.14, 0.98, matTrimStone, 0, 0.21, -1.78, 0.010));

    // HOLLOW church facade with TRUE doorway opening (left + right + header lintel)
    churchScene.add(pbrBox(2.28, 3.85, 0.42, matAdobe, -2.06, 1.925, -2.11, 0.014));
    churchScene.add(pbrBox(2.28, 3.85, 0.42, matAdobe,  2.06, 1.925, -2.11, 0.014));
    churchScene.add(pbrBox(1.88, 1.25, 0.42, matAdobe,  0.00, 3.225, -2.11, 0.014));
    // Deep exterior nave side & rear walls
    churchScene.add(pbrBox(0.32, 3.85, 4.70, matAdobe, -3.04, 1.925, -4.55, 0.012));
    churchScene.add(pbrBox(0.32, 3.85, 4.70, matAdobe,  3.04, 1.925, -4.55, 0.012));
    churchScene.add(pbrBox(6.40, 3.85, 0.32, matAdobe,  0.00, 1.925, -6.82, 0.012));

    // SUBTLE @kwentonijeng WATERMARK on exterior adobe wall (clearly readable, not overdone!)
    const wmExterior = makeWallWatermark('@kwentonijeng', 1.62, 0.36, '#f6e7c6', 0.72, null);
    wmExterior.position.set(0.0, 3.04, -1.64);
    churchScene.add(wmExterior);

    // REAL RECESSED 3D CHURCH INTERIOR (visible during drone dive & every doorway shot!)
    const warmInterior = new THREE.Group();
    churchScene.add(warmInterior);
    const matIntWall = roughMat('#f3e4c8', { kind: 'plaster', seed: 301 });
    const matIntTrim = roughMat('#c89c5a', { kind: 'wood', seed: 302 });
    const matIntFloor = shinyMat('#e0cfb2', { kind: 'tile', seed: 303, roughness: 0.44 });
    const matAisleCarpet = roughMat('#8c2620', { kind: 'fabric', seed: 304 });
    const matPewWood = roughMat('#6b4125', { kind: 'wood', seed: 305 });
    const matCandle = roughMat('#fff6dd', { kind: 'plaster', seed: 306 });
    const matFlame = new THREE.MeshBasicMaterial({ color: '#ffd966' });
    const matAltarCloth = roughMat('#faf4e8', { kind: 'fabric', seed: 307 });

    const intFloor = new THREE.Mesh(new THREE.BoxGeometry(5.80, 0.28, 4.65), matIntFloor);
    intFloor.position.set(0, 0.14, -4.45); intFloor.receiveShadow = true; warmInterior.add(intFloor);
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.02, 4.10), matAisleCarpet);
    carpet.position.set(0, 0.29, -4.15); warmInterior.add(carpet);

    const intWallL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, 4.55), matIntWall);
    intWallL.position.set(-2.82, 2.00, -4.48); warmInterior.add(intWallL);
    const intWallR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.45, 4.55), matIntWall);
    intWallR.position.set( 2.82, 2.00, -4.48); warmInterior.add(intWallR);
    const intBackWall = new THREE.Mesh(new THREE.BoxGeometry(5.80, 3.45, 0.08), matIntWall);
    intBackWall.position.set(0, 2.00, -6.62); warmInterior.add(intBackWall);
    const intCeiling = new THREE.Mesh(new THREE.BoxGeometry(5.80, 0.16, 4.60), matPewWood);
    intCeiling.position.set(0, 3.68, -4.48); warmInterior.add(intCeiling);
    for (const jx of [-0.91, 0.91]) {
      warmInterior.add(pbrBox(0.08, 2.48, 0.44, matTrimStone, jx, 1.50, -2.11, 0.004));
    }

    // Subtle second @kwentonijeng mark on inner nave left plaster wall (seen during drone fly-in!)
    const wmInterior = makeWallWatermark('@kwentonijeng', 1.25, 0.30, '#6e4e32', 0.48, null);
    wmInterior.position.set(-2.76, 1.85, -4.00);
    wmInterior.rotation.y = Math.PI / 2;
    warmInterior.add(wmInterior);

    for (const az of [-3.30, -4.45, -5.60]) {
      for (const sx of [-2.68, 2.68]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.42, 0.24), matIntTrim);
        col.position.set(sx, 1.98, az); warmInterior.add(col);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(5.60, 0.16, 0.20), matPewWood);
      beam.position.set(0, 3.50, az); warmInterior.add(beam);
    }

    for (const pz of [-3.05, -3.72, -4.39, -5.06]) {
      for (const sx of [-1.42, 1.42]) {
        warmInterior.add(pbrBox(1.52, 0.09, 0.36, matPewWood, sx, 0.66, pz, 0.005));
        warmInterior.add(pbrBox(1.52, 0.44, 0.08, matPewWood, sx, 0.92, pz + 0.14, 0.005)); // backrest on door side (+z) so seated churchgoers face the altar (-z)!
        for (const lx of [-0.62, 0.62]) {
          warmInterior.add(pbrBox(0.10, 0.40, 0.32, matPewWood, sx + lx, 0.46, pz, 0.004));
        }
      }
    }

    // Raised sanctuary dais + retablo + altar + tabernacle + crucifix + glowing candles
    warmInterior.add(pbrBox(3.60, 0.18, 1.35, matIntFloor, 0, 0.37, -5.98, 0.006));
    warmInterior.add(pbrBox(1.90, 2.65, 0.18, matIntTrim, 0, 1.78, -6.50, 0.008));
    warmInterior.add(pbrBox(1.56, 2.15, 0.08, matPewWood, 0, 1.68, -6.38, 0.005));
    warmInterior.add(pbrBox(1.52, 0.62, 0.62, matPewWood, 0, 0.77, -5.90, 0.006));
    warmInterior.add(pbrBox(1.58, 0.16, 0.66, matAltarCloth, 0, 1.06, -5.90, 0.004));
    // Small gold tabernacle placed neatly low on the altar (clear of Father!)
    warmInterior.add(pbrBox(0.28, 0.24, 0.20, matShinyBrass, -0.52, 1.24, -5.96, 0.005));
    // LARGE hanging golden sanctuary cross mounted high on the wooden retablo wall BEHIND Father!
    warmInterior.add(pbrBox(0.14, 1.35, 0.08, matShinyBrass, 0.0, 2.28, -6.30, 0.006));
    warmInterior.add(pbrBox(0.84, 0.14, 0.08, matShinyBrass, 0.0, 2.52, -6.30, 0.006));
    const retabloCrossGlow = makeGlowSprite('#ffd97a', 1.85, 0.38);
    retabloCrossGlow.position.set(0.0, 2.38, -6.22);
    warmInterior.add(retabloCrossGlow);
    for (const cx of [-0.58, -0.40, 0.40, 0.58]) {
      warmInterior.add(pbrCyl(0.032, 0.032, 0.28, 8, matCandle, cx, 1.28, -5.88, 0.002));
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), matFlame);
      fl.position.set(cx, 1.46, -5.88); warmInterior.add(fl);
      const cg = makeGlowSprite('#ffd66b', 0.55, 0.72);
      cg.position.set(cx, 1.46, -5.84); warmInterior.add(cg);
    }

    const sgGlass = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#ffcf6b' }));
    sgGlass.position.set(0, 2.95, -6.54); warmInterior.add(sgGlass);
    const sgGlow = makeGlowSprite('#ffdd88', 2.2, 0.48);
    sgGlow.position.set(0, 2.95, -6.46); warmInterior.add(sgGlow);

    for (const hz of [-3.30, -4.65]) {
      warmInterior.add(pbrCyl(0.025, 0.025, 0.75, 6, matShinyBrass, 0, 3.28, hz, 0.002));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.032, 8, 18), matShinyBrass);
      ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.86, hz); warmInterior.add(ring);
      const hg = makeGlowSprite('#ffd27a', 1.45, 0.55);
      hg.position.set(0, 2.86, hz); warmInterior.add(hg);
    }

    // =====================================================================
    // LIVE MASS CONGREGATION (Acts 0-4): Father at altar + seated parishioners
    // Hidden in Act 5 when Mass ends and Miguel closes the church doors!
    // =====================================================================
    const congregationGroup = new THREE.Group();
    warmInterior.add(congregationGroup);

    // Helper: clean stylized back-facing churchgoer (unbroken ink outline, varied Pinoy looks)
    function makeChurchgoer(x, y, z, shirtHex, hairHex, isPriest) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const bodyW = isPriest ? 0.38 : 0.32;
      const bodyH = isPriest ? 0.88 : 0.50;
      const bodyM = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, 0.20), roughMat(shirtHex, { kind: 'fabric', seed: Math.floor(Math.abs(x*100 + z*10)) }));
      bodyM.position.y = bodyH * 0.5;
      outlinePBR(bodyM, 0.010);
      g.add(bodyM);
      if (isPriest) {
        // Gold/red liturgical stole draped down front of white alb
        const stole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.22), roughMat('#b5332a', { kind: 'fabric', seed: 951 }));
        stole.position.set(0, 0.48, 0.01);
        g.add(stole);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.23), matShinyBrass);
        trim.position.set(0, 0.48, 0.01);
        g.add(trim);
      }
      // Head with unbroken dark outline
      const head = new THREE.Mesh(new THREE.SphereGeometry(isPriest ? 0.165 : 0.15, 14, 14), roughMat(isPriest ? '#d9a882' : '#c99672', { kind: 'plaster', seed: 952 }));
      head.position.y = bodyH + 0.16;
      outlinePBR(head, 0.012);
      g.add(head);
      // Hair cap (back-facing for parishioners so they look toward altar, front-facing eyes for Father!)
      if (!isPriest) {
        const hair = new THREE.Mesh(new THREE.SphereGeometry(0.156, 12, 10), roughMat(hairHex, { kind: 'fabric', seed: 953 }));
        hair.position.set(0, bodyH + 0.19, 0.02);
        hair.scale.set(1.0, 0.88, 0.96);
        g.add(hair);
      } else {
        const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), roughMat('#6e6d73', { kind: 'fabric', seed: 954 }));
        hairTop.position.set(0, bodyH + 0.175, 0);
        g.add(hairTop);
        // Gentle friendly eyes & smile facing the congregation (+z)
        const eyeM = new THREE.MeshBasicMaterial({ color: '#1b1518' });
        for (const ex of [-0.055, 0.055]) {
          const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeM);
          e.position.set(ex, bodyH + 0.16, 0.15);
          g.add(e);
        }
      }
      return g;
    }

    // REAL 2D cartoon Father character using addActor (matching Miguel & Tatay style!)
    const fatherActor = addActor(congregationGroup, 'father', 0.0, -6.26);
    fatherActor.root.position.set(0.0, 0.44, -6.26);
    // Subtle red & gold liturgical stole resting flush on Father's white alb chest (behind altar!)
    const fStole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.018), roughMat('#a82e26', { kind: 'fabric', seed: 960 }));
    fStole.position.set(0.0, 0.80, 0.012);
    fatherActor.root.add(fStole);
    const fStoleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.34, 0.022), matShinyBrass);
    fStoleTrim.position.set(0.0, 0.80, 0.014);
    fatherActor.root.add(fStoleTrim);

    // 10 seated churchgoers neatly spaced across the wooden pews facing the altar (-z)
    const pewPeople = [
      [-1.08, 0.74, -3.08, '#3d6385', '#1d1613'],
      [-1.68, 0.74, -3.08, '#9e4742', '#261d18'],
      [ 1.08, 0.74, -3.08, '#4e7a52', '#1b1614'],
      [ 1.72, 0.74, -3.08, '#b5843a', '#4a4542'],
      [-1.22, 0.74, -3.75, '#7c4c78', '#1d1613'],
      [ 1.18, 0.74, -3.75, '#3b5875', '#2a221d'],
      [-1.05, 0.74, -4.42, '#8c5a3c', '#5e5854'],
      [-1.70, 0.74, -4.42, '#4a7a78', '#1c1512'],
      [ 1.12, 0.74, -4.42, '#a34f5a', '#241b17'],
      [ 1.68, 0.74, -5.08, '#546b47', '#1e1815'],
    ];
    for (const [px, py, pz, sh, hr] of pewPeople) {
      congregationGroup.add(makeChurchgoer(px, py, pz, sh, hr, false));
    }

    const naveLight = new THREE.PointLight('#ffca72', 2.15, 9.5);
    naveLight.position.set(0, 2.60, -4.45); warmInterior.add(naveLight);
    const altarLight = new THREE.PointLight('#ffd88a', 1.95, 7.0);
    altarLight.position.set(0, 2.15, -5.65); warmInterior.add(altarLight);

    const doorBeam = makeLightBeam(2.6, 3.6, '#ffe2a4', 0.085);
    doorBeam.position.set(0, 0.72, -1.00); doorBeam.rotation.x = -0.82; churchScene.add(doorBeam);
    const interiorGlow = new THREE.PointLight('#ffbd55', 1.55, 7.5);
    interiorGlow.position.set(0, 1.7, -1.1); churchScene.add(interiorGlow);

    // Exterior architectural pilasters, cornice, gable pediment & pitched terracotta roof
    for (const px of [-2.85, -1.32, 1.32, 2.85]) churchScene.add(pbrBox(0.36, 3.92, 0.28, matTrimStone, px, 1.96, -1.86, 0.010));
    churchScene.add(pbrBox(6.8, 0.24, 1.52, matTrimStone, 0, 3.94, -2.42, 0.012));
    for (let dx = -2.9; dx <= 2.9; dx += 0.45) churchScene.add(pbrBox(0.16, 0.14, 0.18, matTrimStone, dx, 3.76, -1.82, 0.006));

    const gableHalfW = 3.18, gableH = 1.48, gableBaseY = 4.06;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableHalfW, 0); gableShape.lineTo(gableHalfW, 0); gableShape.lineTo(0, gableH); gableShape.closePath();
    const gableMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 5.05, bevelEnabled: false }), matAdobe);
    gableMesh.position.set(0, gableBaseY, -6.94); outlinePBR(gableMesh, 0.014); churchScene.add(gableMesh);

    const slopeAngle = Math.atan2(gableH, gableHalfW), slopeLen = Math.hypot(gableHalfW, gableH) + 0.34;
    const roofDepth = 5.45, roofThick = 0.20;
    for (const side of [-1, 1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, roofThick, roofDepth), matRoof);
      slab.rotation.z = side === -1 ? slopeAngle : -slopeAngle;
      slab.position.set(
        side * (gableHalfW * 0.5) + (side === -1 ? -Math.sin(slopeAngle) : Math.sin(slopeAngle)) * (roofThick * 0.5),
        gableBaseY + (gableH * 0.5) + Math.cos(slopeAngle) * (roofThick * 0.5), -4.35
      );
      outlinePBR(slab, 0.012); churchScene.add(slab);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.14, 0.14, 0.16), matTrimStone);
      trim.rotation.z = side === -1 ? slopeAngle : -slopeAngle;
      trim.position.set(side * (gableHalfW * 0.5), gableBaseY + (gableH * 0.5) - 0.04, -1.82);
      outlinePBR(trim, 0.008); churchScene.add(trim);
    }
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, roofDepth + 0.08, 12), matRoof);
    ridge.rotation.x = Math.PI / 2; ridge.position.set(0, gableBaseY + gableH + 0.14, -4.35);
    outlinePBR(ridge, 0.010); churchScene.add(ridge);

    const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.075, 10, 24), matTrimStone);
    roseFrame.position.set(0, gableBaseY + 0.62, -1.86); outlinePBR(roseFrame, 0.010); churchScene.add(roseFrame);
    const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), matGlass);
    roseGlass.position.set(0, gableBaseY + 0.62, -1.87); churchScene.add(roseGlass);

    churchScene.add(pbrBox(0.42, 0.20, 0.42, matTrimStone, 0, gableBaseY + gableH + 0.22, -2.38, 0.010));
    churchScene.add(pbrBox(0.15, 0.84, 0.15, matShinyBrass, 0, gableBaseY + gableH + 0.72, -2.38, 0.010));
    churchScene.add(pbrBox(0.54, 0.14, 0.15, matShinyBrass, 0, gableBaseY + gableH + 0.86, -2.38, 0.010));

    // Bell tower
    churchScene.add(pbrBox(1.55, 5.05, 1.35, matTower, -3.62, 2.525, -2.55, 0.014));
    churchScene.add(pbrBox(1.80, 0.20, 1.56, matTrimStone, -3.62, 5.05, -2.55, 0.012));
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.30, 0.92, 4), matRoof);
    towerRoof.rotation.y = Math.PI / 4; towerRoof.position.set(-3.62, 5.61, -2.55);
    outlinePBR(towerRoof, 0.012); churchScene.add(towerRoof);
    const towerFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), matShinyBrass);
    towerFinial.position.set(-3.62, 6.12, -2.55); outlinePBR(towerFinial, 0.006); churchScene.add(towerFinial);
    churchScene.add(pbrBox(0.70, 1.05, 0.12, roughMat('#241c29', { kind: 'concrete', seed: 131 }), -3.62, 4.08, -1.86, 0.008));
    churchScene.add(pbrCyl(0.14, 0.28, 0.38, 16, matShinyBrass, -3.62, 3.92, -1.78, 0.009));

    // Swinging carved wooden church doors
    const doorPivotL = new THREE.Group(); doorPivotL.position.set(-0.92, 1.44, -1.94); churchScene.add(doorPivotL);
    const doorPivotR = new THREE.Group(); doorPivotR.position.set( 0.92, 1.44, -1.94); churchScene.add(doorPivotR);
    doorPivotL.add(pbrBox(0.90, 2.30, 0.14, matWood, 0.45, 0, 0, 0.010));
    doorPivotR.add(pbrBox(0.90, 2.30, 0.14, matWood, -0.45, 0, 0, 0.010));
    for (const [piv, off] of [[doorPivotL, 0.45], [doorPivotR, -0.45]]) {
      for (const py of [-0.50, 0.56]) piv.add(pbrBox(0.58, 0.54, 0.06, matWood, off, py, 0.08, 0.006));
      const kn = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.016, 8, 16), matShinyBrass);
      kn.position.set(off > 0 ? 0.70 : -0.70, -0.28, 0.11); outlinePBR(kn, 0.004); piv.add(kn);
    }
    churchScene.add(pbrBox(2.34, 0.32, 0.42, roughMat('#9e8466', { kind: 'stone', seed: 31, repeat: [2, 1], roughness: 0.94, bumpScale: 0.16 }), 0, 2.74, -1.88, 0.012));
    for (const sx of [-1.08, 1.08]) churchScene.add(pbrBox(0.34, 2.66, 0.42, matTrimStone, sx, 1.46, -1.88, 0.012));

    for (const sx of [-2.08, 2.08]) {
      churchScene.add(pbrBox(0.88, 1.44, 0.14, matWood, sx, 2.08, -1.89, 0.010));
      churchScene.add(pbrBox(0.70, 1.24, 0.06, matGlass, sx, 2.08, -1.83, 0));
    }

    // Parols spaced cleanly so facade reads festive & open
    const parols = [
      makeParol3D(-2.02, 3.22, -1.16, 0.56, '#e64b3c', '#ffe066'),
      makeParol3D(-1.05, 3.58, -1.04, 0.46, '#3ab5a8', '#ffe066'),
      makeParol3D( 1.05, 3.58, -1.04, 0.46, '#3ab5a8', '#ffe066'),
      makeParol3D( 2.02, 3.22, -1.16, 0.56, '#e64b3c', '#ffe066'),
    ];
    for (const p of parols) churchScene.add(p);

    for (const sx of [-1.52, 1.52]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.18), matShinyBrass);
      lamp.position.set(sx, 2.48, -1.58); outlinePBR(lamp, 0.006); churchScene.add(lamp);
      const gl = makeGlowSprite('#ffcf75', 0.92, 0.32); gl.position.set(sx, 2.48, -1.48); churchScene.add(gl);
      const pl = new THREE.PointLight('#ffca70', 0.85, 4.6); pl.position.set(sx, 2.48, -1.25); churchScene.add(pl);
    }

    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.72, 28), new THREE.MeshBasicMaterial({ color: '#fff3d1' }));
    moon.position.set(3.15, 7.65, -9.8); churchScene.add(moon);
    const moonGlow = makeGlowSprite('#ffeab0', 3.4, 0.38); moonGlow.position.set(3.15, 7.65, -9.9); churchScene.add(moonGlow);

    // Rain streaks group (strictly deterministic, active ONLY in Act 3 storm & subtle drizzle in Act 5!)
    const rainGroup = new THREE.Group();
    const rainDrops = [];
    const rRng = _rng(99123);
    const matRain = new THREE.MeshBasicMaterial({ color: '#b7d4ff', transparent: true, opacity: 0.42 });
    for (let i = 0; i < 95; i++) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.42, 0.015), matRain);
      const bx = (rRng() - 0.5) * 11.0;
      const by = rRng() * 6.5;
      const bz = -2.2 + rRng() * 7.0;
      d.position.set(bx, by, bz);
      rainDrops.push({ mesh: d, bx, by, bz, sp: 6.5 + rRng() * 2.5 });
      rainGroup.add(d);
    }
    rainGroup.visible = false;
    churchScene.add(rainGroup);

    // Story props on church steps
    const coffeeSet = makeCoffeeAndBibingka();
    coffeeSet.position.set(1.25, 0.14, -0.68);
    coffeeSet.visible = false;
    churchScene.add(coffeeSet);

    const envProp = makeEnvelope(0.38, 0.24);
    envProp.position.set(0.65, 0.32, -1.32);
    envProp.rotation.x = -0.35;
    envProp.visible = false;
    churchScene.add(envProp);

    const stepRock = pbrBox(0.16, 0.08, 0.14, matTrimStone, 0.65, 0.32, -1.34, 0.005);
    stepRock.visible = false;
    churchScene.add(stepRock);

    // Cast on church steps
    const miguel = addActor(churchScene, 'miguel', -0.78, -0.78);
    const tatay = addActor(churchScene, 'tatay', 0.96, -1.05);

    // Brass cross necklace pendant + delicate dark woven cord (lase) around Miguel's neck!
    const miguelCross = makeCrossCharm();
    miguelCross.scale.set(0.72, 0.72, 0.72);
    miguelCross.position.set(0.0, 0.76, 0.20);
    const matCord = new THREE.MeshBasicMaterial({ color: '#2b2019' });
    // Tiny brass bail ring attaching cross to necklace cord
    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), matShinyBrass);
    bail.position.set(0.0, 0.11, 0.0);
    miguelCross.add(bail);
    // Left & right necklace cords looping naturally up to Miguel's neck/collar
    const cordL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), matCord);
    cordL.position.set(-0.088, 0.245, -0.01);
    cordL.rotation.z = 0.56;
    miguelCross.add(cordL);
    const cordR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), matCord);
    cordR.position.set( 0.088, 0.245, -0.01);
    cordR.rotation.z = -0.56;
    miguelCross.add(cordR);
    miguel.root.add(miguelCross);

    // Tatay's worn envelope tucked low near lap/chest during Acts 1-4 (face 100% visible!)
    const tatayEnv = makeEnvelope(0.22, 0.14);
    tatayEnv.position.set(0.08, 0.60, 0.20);
    tatayEnv.rotation.z = -0.10;
    tatay.root.add(tatayEnv);

    // Smooth helper for easing
    function _easeM(x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 2*x*x : 1 - Math.pow(-2*x+2, 2)/2; }
    function _lerpM(a, b, k) { return a + (b - a) * k; }
    function _lerp3M(a, b, k) { return [_lerpM(a[0], b[0], k), _lerpM(a[1], b[1], k), _lerpM(a[2], b[2], k)]; }

    // Determine who is currently speaking from verbatim CAPTIONS (mouth-sync strictly on dialogue!)
    function activeSpeakerAt(t) {
      const cap = CAPTIONS.find(c => t >= c.start && t <= c.end);
      return cap ? cap.speaker : null;
    }

    function _updateCaptionM(t) {
      const el = document.getElementById('caption');
      if (!el) return;
      const cap = CAPTIONS.find(c => t >= c.start && t <= c.end);
      if (!cap) { el.innerHTML = ''; return; }
      const ws = cap.text.split(' ');
      let activeIdx = 0;
      for (let i = 0; i < cap.words.length; i++) {
        if (t >= cap.words[i]) activeIdx = i;
      }
      el.innerHTML = ws.map((w, i) =>
        i === activeIdx
          ? `<span class="active">${w}</span>`
          : `<span>${w}</span>`
      ).join(' ');
    }

    function renderAt(t) {
      t = Math.max(0, Math.min(DURATION, t));
      _updateCaptionM(t);
      const spk = activeSpeakerAt(t);

      // Gentle parol sway
      for (let i = 0; i < parols.length; i++) {
        parols[i].rotation.z = Math.sin(t * 1.15 + i * 1.1) * 0.045;
      }

      // Default open church doors & visible actors
      doorPivotL.rotation.y = -1.36;
      doorPivotR.rotation.y =  1.36;
      warmInterior.visible = true;
      congregationGroup.visible = (t < SEGS.act5_narr.start);
      if (congregationGroup.visible) {
        fatherActor.root.visible = true;
        const fAction = (Math.floor(t / 4.0) % 2 === 0) ? 'wave' : 'stand';
        fatherActor.play({ view: 'front', pose: 'stand', action: fAction, expr: 'neutral', t, dir: 1, talking: true });
      }
      doorBeam.visible = true;
      interiorGlow.intensity = 1.55;
      coffeeSet.visible = false;
      envProp.visible = false;
      envProp.userData.photo.visible = false;
      stepRock.visible = false;
      rainGroup.visible = false;
      tatayEnv.visible = true;
      miguel.root.visible = true;
      tatay.root.visible = true;

      // Update rain animation deterministically when active
      function animateRain(density) {
        rainGroup.visible = true;
        for (let i = 0; i < rainDrops.length; i++) {
          const r = rainDrops[i];
          r.mesh.visible = i < density;
          const y = ((r.by - t * r.sp) % 6.5 + 6.5) % 6.5;
          r.mesh.position.set(r.bx, y, r.bz);
        }
      }

      // Default positions
      miguel.root.position.set(-0.56, 0.14, -0.86);
      tatay.root.position.set(1.58, 0.14, -0.84);
      let mCfg = { view: 'front', pose: 'stand', action: 'wave', expr: 'neutral', t, dir: 1, talking: spk === 'miguel' };
      let tCfg = { view: 'front', pose: 'sit', action: null, expr: 'sad', t, dir: -1, talking: spk === 'tatay' };

      // =====================================================================
      // 0.00 - 8.50s: CINEMATIC DRONE INTRO (Sky -> Into Church -> Out to Tatay!)
      // =====================================================================
      if (t < 8.50) {
        miguel.root.visible = false;
        tatay.root.position.set(1.58, 0.14, -0.84);
        tCfg = { view: 'front', pose: 'sit', action: null, expr: 'sad', t, dir: -1, talking: false };
        if (t < 2.60) {
          const k = _easeM(t / 2.60);
          setCineCam([0.0, 12.8, 12.5], [0.0, 3.0, 5.2], [0.0, 2.2, -3.5], [0.0, 1.55, -2.5], k, { fov0: 54, fov1: 48, t, sway: 0.04 });
        } else if (t < 5.20) {
          const k = _easeM((t - 2.60) / 2.60);
          // Fast drone dive straight through the hollow doorway into the warm 3D nave!
          setCineCam([0.0, 2.15, 3.8], [-0.45, 1.75, -3.95], [0.0, 1.55, -5.8], [0.0, 1.50, -6.1], k, { fov0: 50, fov1: 58, t, sway: 0.03 });
        } else {
          const k = _easeM((t - 5.20) / 3.30);
          // Smooth whip-turn / pull back out the doorway straight to Tatay on the steps!
          setCineCam([-0.45, 1.75, -3.95], [0.75, 1.52, 2.65], [0.0, 1.50, -6.0], [1.18, 0.96, -0.58], k, { fov0: 56, fov1: 40, roll0: -0.04, roll1: 0.0, t, sway: 0.02 });
        }
      }
      // =====================================================================
      // ACT 1 (8.50 - 49.71s): Unang Pasko & Unang Usapan
      // =====================================================================
      else if (t < SEGS.act1_dlg.start) {
        const k = _easeM((t - 8.50) / (SEGS.act1_dlg.start - 8.50));
        miguel.root.visible = false;
        tCfg = { view: 'front', pose: 'sit', action: null, expr: 'sad', t, dir: -1, talking: false };
        setCineCam([1.15, 1.60, 3.60], [1.32, 1.28, 1.75], [1.52, 0.94, -0.84], [1.58, 0.98, -0.84], k, { fov0: 42, fov1: 36, t, sway: 0.02 });
      }
      else if (t < SEGS.act2_narr.start) {
        const u = (t - SEGS.act1_dlg.start) / (SEGS.act2_narr.start - SEGS.act1_dlg.start);
        miguel.root.position.set(-0.56, 0.14, -0.86);
        mCfg = { view: 'front', pose: 'stand', action: spk === 'miguel' ? 'point' : 'stand', expr: spk === 'miguel' ? 'happy' : 'neutral', t, dir: 1, talking: spk === 'miguel' };
        tCfg = { view: 'front', pose: 'sit', action: spk === 'tatay' ? 'wave' : null, expr: spk === 'tatay' ? 'neutral' : 'sad', t, dir: -1, talking: spk === 'tatay' };
        if (u < 0.45) {
          setCineCam([-1.15, 1.72, 4.65], [-0.30, 1.58, 4.10], [0.10, 1.15, -1.05], [0.15, 1.12, -1.05], _easeM(u / 0.45), { fov0: 46, fov1: 42, t });
        } else {
          setCineCam([1.15, 1.60, 4.15], [0.45, 1.50, 3.55], [0.75, 1.08, -1.05], [0.22, 1.15, -0.95], _easeM((u - 0.45) / 0.55), { fov0: 40, fov1: 38, t });
        }
      }
      // =====================================================================
      // ACT 2 (50.91 - 112.06s): Kape, Bibingka & Clues
      // =====================================================================
      else if (t < SEGS.act3_narr1.start) {
        coffeeSet.visible = true;
        miguel.root.position.set(0.92, 0.14, -0.84);
        tatay.root.position.set(1.58, 0.14, -0.84);
        mCfg = { view: 'front', pose: 'sit', action: (t >= 73.0 && t <= 79.0) ? 'eat' : (spk === 'miguel' ? 'drink' : 'stand'), expr: spk === 'miguel' ? 'happy' : 'neutral', t, dir: 1, talking: spk === 'miguel' };
        tCfg = { view: 'front', pose: 'sit', action: spk === 'tatay' ? 'drink' : null, expr: spk === 'tatay' ? 'happy' : 'neutral', t, dir: -1, talking: spk === 'tatay' };
        const u = (t - SEGS.act2_narr.start) / (SEGS.act3_narr1.start - SEGS.act2_narr.start);
        if (u < 0.30) {
          setCineCam([0.85, 1.95, 4.75], [1.15, 1.48, 3.65], [1.20, 1.05, -0.90], [1.25, 1.02, -0.84], _easeM(u / 0.30), { fov0: 46, fov1: 40, t });
        } else if (u < 0.65) {
          setCineCam([0.80, 1.42, 2.95], [1.22, 1.32, 2.35], [1.22, 0.96, -0.84], [1.25, 0.98, -0.84], _easeM((u - 0.30) / 0.35), { fov0: 40, fov1: 36, t });
        } else {
          setCineCam([1.65, 1.40, 2.75], [1.32, 1.30, 2.05], [1.32, 1.00, -0.84], [1.28, 1.02, -0.84], _easeM((u - 0.65) / 0.35), { fov0: 38, fov1: 34, t });
        }
      }
      // =====================================================================
      // ACT 3 (113.36 - 217.59s): Malakas na Ulan & Ang Tanong sa Pagpapatawad
      // =====================================================================
      else if (t < SEGS.act4_narr.start) {
        animateRain(95);
        coffeeSet.visible = true;
        const u = (t - SEGS.act3_narr1.start) / (SEGS.act4_narr.start - SEGS.act3_narr1.start);
        if (t < SEGS.act3_narr2.start) {
          miguel.root.position.set(0.92, 0.14, -0.84);
          tatay.root.position.set(1.58, 0.14, -0.84);
          mCfg = { view: 'front', pose: 'stand', action: 'point', expr: 'worried', t, dir: 1, talking: spk === 'miguel' };
          tCfg = { view: 'front', pose: 'sit', action: null, expr: 'sad', t, dir: -1, talking: spk === 'tatay' };
          setCineCam([1.85, 1.85, 4.15], [1.10, 1.42, 3.15], [1.22, 1.05, -0.84], [1.25, 1.02, -0.84], _easeM(Math.min(1, u * 3.0)), { fov0: 46, fov1: 40, roll0: -0.03, roll1: -0.01, t });
        } else {
          miguel.root.position.set(0.92, 0.14, -0.84);
          tatay.root.position.set(1.58, 0.14, -0.84);
          mCfg = { view: 'front', pose: 'sit', action: (t >= 186.0 && t <= 192.0) ? 'cry' : null, expr: (t >= 186.0 && t <= 192.0) ? 'cry' : (t > 180 ? 'neutral' : 'sad'), t, dir: 1, talking: spk === 'miguel' };
          tCfg = { view: 'front', pose: 'sit', action: t > 195 ? 'cry' : null, expr: t > 195 ? 'cry' : 'worried', t, dir: -1, talking: spk === 'tatay' };
          if (t < 180) {
            setCineCam([0.82, 1.40, 2.85], [1.10, 1.30, 2.15], [1.15, 0.98, -0.84], [1.18, 1.00, -0.84], _easeM((t - SEGS.act3_narr2.start) / 37.0), { fov0: 40, fov1: 35, roll0: 0.0, roll1: 0.015, t });
          } else {
            setCineCam([1.65, 1.36, 2.50], [1.32, 1.28, 1.95], [1.32, 1.00, -0.84], [1.28, 1.02, -0.84], _easeM((t - 180) / 37.5), { fov0: 36, fov1: 32, roll0: -0.015, roll1: -0.025, t });
          }
        }
      }
      // =====================================================================
      // ACT 4 (219.09 - 271.50s): Ang Huling Bisperas ng Pasko
      // =====================================================================
      else if (t < SEGS.act5_narr.start) {
        const u = (t - SEGS.act4_narr.start) / (SEGS.act5_narr.start - SEGS.act4_narr.start);
        miguel.root.position.set(0.92, 0.14, -0.84);
        tatay.root.position.set(1.58, 0.14, -0.84);
        mCfg = { view: 'front', pose: 'sit', action: spk === 'miguel' ? 'wave' : null, expr: 'worried', t, dir: 1, talking: spk === 'miguel' };
        if (u < 0.78) {
          tCfg = (t >= 225.0 && t <= 231.0) ? { view: 'side', pose: 'walk', action: 'stand', expr: 'tired', t, dir: -1, talking: false } : { view: 'front', pose: 'sit', action: null, expr: 'tired', t, dir: -1, talking: spk === 'tatay' };
          setCineCam([1.10, 1.50, 3.25], [1.22, 1.34, 2.30], [1.22, 1.02, -0.84], [1.25, 1.02, -0.84], _easeM(u / 0.78), { fov0: 42, fov1: 36, t });
        } else {
          // Tatay slowly walks away into the cold night
          const wk = _easeM((u - 0.78) / 0.22);
          tatay.root.position.set(_lerpM(1.58, 3.85, wk), _lerpM(0.14, 0.0, Math.min(1, wk * 2.5)), _lerpM(-0.84, 1.55, wk));
          tCfg = { view: 'side', pose: 'walk', action: 'stand', expr: 'sad', t, dir: 1, talking: false };
          mCfg = { view: 'front', pose: 'stand', action: 'wave', expr: 'sad', t, dir: 1, talking: false };
          setCineCam([-0.45, 1.55, 3.80], [0.85, 1.85, 5.20], [0.66, 1.05, -1.06], [2.65, 1.02, 0.85], wk, { fov0: 42, fov1: 48, t });
        }
      }
      // =====================================================================
      // ACT 5 (273.10 - 348.89s): Ang Liham sa Hagdan (TWIST REVEAL!)
      // =====================================================================
      else if (t < 348.89) {
        animateRain(36);
        tatay.root.visible = false;
        tatayEnv.visible = false;
        coffeeSet.visible = true;
        stepRock.visible = true;
        envProp.visible = true;
        if (t < SEGS.act5_letter.start) {
          // Miguel alone searching, finds envelope under stone
          const k = _easeM((t - SEGS.act5_narr.start) / (SEGS.act5_letter.start - SEGS.act5_narr.start));
          miguel.root.position.set(_lerpM(-0.50, 0.25, k), 0.14, _lerpM(-0.84, -1.02, k));
          mCfg = { view: 'front', pose: k > 0.6 ? 'sit' : 'stand', action: 'think', expr: 'sad', t, dir: 1, talking: false };
          setCineCam([0.0, 2.35, 5.25], [0.42, 1.25, 1.95], [0.05, 1.10, -1.15], [0.48, 0.65, -1.25], k, { fov0: 48, fov1: 36, t });
        } else {
          // Envelope opens, faded baby photo + brass cross appear, Miguel breaks down crying!
          envProp.position.set(0.32, 0.92, -0.58);
          envProp.rotation.set(0.0, 0.0, 0.0);
          envProp.userData.photo.visible = true;
          stepRock.visible = false;
          miguel.root.position.set(-0.50, 0.14, -0.84);
          mCfg = { view: 'front', pose: 'sit', action: 'cry', expr: 'cry', t, dir: 1, talking: false };
          const k = _easeM((t - SEGS.act5_letter.start) / (348.89 - SEGS.act5_letter.start));
          if (k < 0.35) {
            setCineCam([0.32, 1.12, 1.45], [0.32, 1.00, 0.85], [0.32, 0.92, -0.58], [0.32, 0.92, -0.58], _easeM(k / 0.35), { fov0: 34, fov1: 26, t });
          } else {
            setCineCam([-0.15, 1.45, 2.45], [-0.10, 1.65, 3.85], [-0.18, 1.00, -1.00], [0.0, 1.15, -1.25], _easeM((k - 0.35) / 0.65), { fov0: 34, fov1: 42, roll0: 0.025, roll1: 0.0, t });
          }
        }
      }
      // =====================================================================
      // 348.89 - 356.39s: SYMMETRICAL REVERSE DRONE OUTRO BACK TO STARRY SKY!
      // =====================================================================
      else {
        animateRain(25);
        tatay.root.visible = false;
        tatayEnv.visible = false;
        coffeeSet.visible = true;
        envProp.visible = true;
        envProp.userData.photo.visible = true;
        envProp.position.set(0.32, 0.92, -0.58);
        miguel.root.position.set(-0.50, 0.14, -0.84);
        mCfg = { view: 'front', pose: 'sit', action: 'cry', expr: 'cry', t, dir: 1, talking: false };
        const k = _easeM((t - 348.89) / (DURATION - 348.89));
        setCineCam([-0.10, 1.65, 3.85], [0.0, 12.6, 13.0], [0.0, 1.15, -1.25], [0.0, 2.20, -3.50], k, { fov0: 42, fov1: 56, t, sway: 0.03 });
      }

      miguelCross.position.y = mCfg.pose === 'sit' ? 0.56 : 0.78;
      tatayEnv.position.y = tCfg.pose === 'sit' ? 0.44 : 0.66;
      if (miguel.root.visible) miguel.play(mCfg);
      if (tatay.root.visible) tatay.play(tCfg);
      renderer.render(churchScene, camera);
    }

    window.__renderFrameAt = (s) => {
      if (typeof _playing !== 'undefined') _playing = false;
      if (typeof window.seek === 'function') window.seek(s);
      renderAt(s);
    };
