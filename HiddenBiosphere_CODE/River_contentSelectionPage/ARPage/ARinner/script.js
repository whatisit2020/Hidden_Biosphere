
/*전역 DOM 요소와 상태*/
let sceneRoot;

/*간단 설명창*/
let infoPanel;
let infoCloseButton;
let infoCategory;
let infoTitle;
let infoDescription;

/*중앙 터치 가이드*/
let touchGuide;

/*도감*/
let encyclopediaButton;
let encyclopediaModal;
let encyclopediaCloseButton;
let encyclopediaSubtitle;
let encyclopediaTitle;
let encyclopediaGrid;
let encyclopediaPagination;
let encyclopediaBugSymbol;
let encyclopediaLarvaSymbol;

/*개별 생물 상세*/
let speciesModal;
let speciesCloseButton;
let speciesImage;
let speciesCategory;
let speciesName;
let speciesScientificName;
let speciesDescription;

/*선택 상태*/
let selectedPart = null;
let encyclopediaPage = 0;

/*두 손가락 제스처 상태*/
let gestureActive = false;
let blockObjectClick = false;
let blockClickTimer = null;
let startDistance = 0;
let startCenter = { x: 0, y: 0 };
let startScale = 40;
let startPosition = { x: 200, y: -40, z: -100 };

/*AR.js 로딩 화면*/
function hideLoader() {
  const loader = document.querySelector(".arjs-loader");
  if (loader) {
    loader.style.display = "none";
  }
}

window.addEventListener("arjs-nft-loaded", hideLoader);
setTimeout(hideLoader, 10000);

/*모바일 AR 터치 Raycaster*/
AFRAME.registerComponent("ar-touch-raycaster", {
  init: function () {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.onTouchStart = this.onTouchStart.bind(this);
    window.addEventListener("touchstart", this.onTouchStart, { passive: false });
  },
  onTouchStart: function (event) {
    const target = event.target;

    /*HTML UI 터치는 AR에서 제외*/
    if (
      target &&
      target.closest &&
      target.closest(
        ".back, " +
        ".info-panel, " +
        ".encyclopedia-button, " +
        ".encyclopedia-modal, " +
        ".species-modal"
      )
    ) {
      return;
    }

    /*설명창이 열려 있으면 차단*/
    if (infoPanel && infoPanel.classList.contains("is-open")) {
      return;
    }

    /*한 손가락 터치만 사용*/
    if (event.touches.length !== 1 || gestureActive || blockObjectClick) {
      return;
    }

    const sceneElement = this.el.sceneEl;
    if (!sceneElement) return;
    const camera = sceneElement.camera;
    const canvas = sceneElement.canvas;
    if (!camera || !canvas) return;

    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    /*터치 좌표 변환*/
    this.pointer.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
    camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointer, camera);

    /*모든 히트박스 검색*/
    const clickableElements = Array.from(
      document.querySelectorAll(".clickable")
    );
    const objectsToIntersect = [];

    clickableElements.forEach((element) => {
      if (!element.object3D) return;
      const part = element.dataset.part || element.getAttribute("data-part");
      element.object3D.updateMatrixWorld(true);
      element.object3D.traverse((child) => {
        child.userData.arPart = part;
        child.userData.arClickableElement = element;
        if (child.isMesh) {
          objectsToIntersect.push(child);
        }
      });
    });

    const intersections = this.raycaster.intersectObjects(
      objectsToIntersect,
      false
    );
    if (intersections.length === 0) {
      console.log("터치된 히트박스 없음");
      return;
    }

    const intersection = intersections[0];
    const part = intersection.object.userData.arPart;
    const clickableElement =
      intersection.object.userData.arClickableElement;
    if (!part || !clickableElement) return;

    console.log("Touched part:", part, "distance:", intersection.distance);
    if (event.cancelable) {
      event.preventDefault();
    }
    event.stopPropagation();
    openInfoPanel(part);
  },
  remove: function () {
    window.removeEventListener("touchstart", this.onTouchStart);
  }
});

/*AR 오브젝트와 도감 데이터*/

/*AR 오브젝트와 도감 데이터*/
const objectInfo = {
  /*윗쪽 물고기*/
  "upper-fish": {
    category: "魚類",
    title: "水中を泳ぐ魚類",
    description: "河川には、水中を泳ぎながら生活するさまざまな魚類が生息している。流れの速い瀬や、水深が深く流れの緩やかな淵など、種類によって利用する環境は異なる。また、付着藻類や水生昆虫、流れてくる小さな生物などを餌として利用し、河川の食物網の一部を担っている。",
/*
河川における魚類の生息場所と構造（土木研究所・解説資料）|https://www.pwri.go.jp/team/kyousei/jpn/research/m3_04_20.htm
河川における魚類の生息環境（国土交通省 北海道開発局・解説資料）|https://www.hkd.mlit.go.jp/ky/kn/kawa_kei/ud49g7000000c4r6-att/ud49g7000000c55t.pdf
河川の瀬と淵における生態的機能（国土交通省・解説資料）|https://www.mlit.go.jp/river/shishin_guideline/kasen/suishitsu/pdf2/6_dai6shou%20suishitutyousa.pdf
*/
    encyclopedia: {
      subtitle: "川の中\n微小生態系",
      title: "魚類",
      species: [
        {
          category: "魚類",
          name: "オイカワ",
          scientificName: "Opsariichthys platypus",
          latitude: "北緯約20°〜40°（亜熱帯〜温帯）",
/*
オイカワ（東京都建設局・解説資料）|https://www.kensetsu.metro.tokyo.lg.jp/river/kankyo/ikimono/ikimono/sakana/500070
オイカワ（神奈川県・解説資料）|https://www.pref.kanagawa.jp/docs/a4y/images/oikawa.html
オイカワ（滋賀県立琵琶湖博物館・解説資料）|https://www.lberi.jp/iframe_dir/data/opsariichthys-platypus/index.html
オイカワ（国立環境研究所・解説資料）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50710.html

オイカワの自然分布（国立環境研究所・解説資料）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50710.html
オイカワの分布（国立科学博物館・解説資料）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/cyprinnidae/danioninae/027.html
*/
          description: "オイカワは、主に河川の中流から下流域に生息するコイ科の淡水魚である。体は細長く、流れのある場所を活発に泳ぎながら生活している。付着藻類や水生昆虫、落下昆虫などを食べる雑食性であり、生息環境によって利用する餌が異なる。また、繁殖期の雄には赤色や青緑色の鮮やかな婚姻色が現れる特徴がある。",
          image: "../../../assets/River/EncyclopediaPage/OpsariichthysPlatypus.png"
        },
        {
          category: "魚類",
          name: "カワムツ",
          scientificName: "Nipponocypris temminckii",
          latitude: "北緯約20°〜40°（温帯〜亜熱帯）",
/*
カワムツ（国土交通省 中国地方整備局・解説資料）|https://www.cgr.mlit.go.jp/yasaka/ikimono/organism2018/d0007.htm
カワムツ（神奈川県・解説資料）|https://www.pref.kanagawa.jp/docs/a4y/images/oyanirami.html
カワムツ（栃木県なかがわ水遊園・解説資料）|https://tnap.jp/creature/detail.php?id=54
カワムツ（国立環境研究所・解説資料）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50720.html

カワムツの自然分布（国立環境研究所・解説資料）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50720.html
カワムツの分布（神奈川県・解説資料）|https://www.pref.kanagawa.jp/docs/a4y/images/oyanirami.html
*/
          description: "カワムツは、主に河川の上流から中流域に生息するコイ科の淡水魚である。体の側面には暗い縦帯があり、流れの緩やかな淵や岸辺の植物の陰などで群れをつくって生活している。水生昆虫や水面に落下した昆虫、付着藻類などを食べる雑食性である。また、繁殖期には雄の体に婚姻色が現れ、流れの緩やかな場所の砂礫底などで産卵する。",
          image: "../../../assets/River/EncyclopediaPage/NipponocyprisTemminckii.png"
        },
        {
          category: "魚類",
          name: "アユ",
          scientificName: "Plecoglossus altivelis",
          latitude: "北緯約20°〜45°（亜熱帯〜冷温帯）",
/*
アユの生態と生活史（農林水産省・解説資料）|https://www.maff.go.jp/j/nousin/keityo/kankyo/pdf/kaisetu_file2.pdf
アユの分布と生活史（国立科学博物館・解説資料）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/osmeridae/009.html
アユの生態と食性（大阪府立環境農林水産総合研究所・解説資料）|https://www.knsk-osaka.jp/zukan/zukan_database/tansui/2550b2c26477834/3950b57adfc47f4.html

アユの自然分布（国立環境研究所・解説資料）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50870.html
アユの分布（国立科学博物館・解説資料）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/osmeridae/009.html
アユの生息域と亜種（環境省・解説資料）|https://www.env.go.jp/water/heisa/heisa_net/setouchiNet/seto/g1/g1chapter1/ikimono/ayu.html
*/
          description: "アユは、日本をはじめとする東アジアの河川に生息する淡水魚である。一般的には、川でふ化した仔魚が海へ下り、成長した後に再び川を遡上する生活史をもつ。河川で成長した個体は、主に石の表面に付着した藻類などを食べ、餌場となる場所を縄張りとして守ることがある。また、秋に産卵し、多くの個体は産卵後に一生を終える特徴がある。",
          image: "../../../assets/River/EncyclopediaPage/PlecoglossusAltivelis.png"
        },
        {
          category: "魚類",
          name: "アブラハヤ",
          scientificName: "Rhynchocypris lagowskii",
          latitude: "北緯約30°〜60°（温帯〜亜寒帯）",
/*
アブラハヤの生態と食性（国土交通省 北陸地方整備局・解説資料）|https://www.hrr.mlit.go.jp/matumoto/contents/sub/school/image/pdf/04chapter4_8.pdf
アブラハヤの生息環境（国土交通省 酒田河川国道事務所・解説資料）|https://www.thr.mlit.go.jp/bumon/j76301/homepage/river/samidare/fish/fish_aburahaya.html
アブラハヤの形態と自然分布（国立科学博物館・解説資料）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/cyprinnidae/leuciscinae/006.html

アブラハヤの生態と食性（国土交通省 北陸地方整備局・解説資料）|https://www.hrr.mlit.go.jp/matumoto/contents/sub/school/image/pdf/04chapter4_8.pdf
アブラハヤの生息環境（国土交通省 酒田河川国道事務所・解説資料）|https://www.thr.mlit.go.jp/bumon/j76301/homepage/river/samidare/fish/fish_aburahaya.html
アブラハヤの形態と自然分布（国立科学博物館・解説資料）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/cyprinnidae/leuciscinae/006.html
アブラハヤの日本国内分布（新潟市水族館・解説資料）|https://www.marinepia.or.jp/picturebook/fish/entry-10992.html
アブラハヤの分類と形態（滋賀県立琵琶湖博物館・解説資料）|https://www.lberi.jp/iframe_dir/data/rhynchocypris-lagowskii-steindachneri/index.html
*/
          description: "アブラハヤは、主に河川の上流から中流域や湖沼に生息する小型の淡水魚である。体は細長く、表面にはぬめりがあり、体側には暗い縦帯が見られる。比較的流れの緩やかな場所や岩陰などを利用しながら、群れをつくって生活する。水生昆虫や水面に落下した昆虫、付着藻類などを食べる雑食性であり、河川のさまざまな生物と関わりながら生活している。",
          image: "../../../assets/River/EncyclopediaPage/RhynchocyprisLagowskii.png"
        }
      ]
    }
  },

  /*아랫쪽 물고기*/
  "bottom-fish": {
    category: "魚類",
    title: "川底に生息する魚類",
    description: "川底には、石の隙間や砂地などを生活場所とする魚類が生息している。これらの魚類には、川底に体を寄せて生活するものや、石の間に隠れるものなどがいる。水生昆虫や小さな動物を餌として利用し、川底の地形や底質と密接に関わりながら生活している。",
/*
石の隙間を利用する魚たち（国立研究開発法人 土木研究所 自然共生研究センター）|https://www.pwri.go.jp/team/kyousei/jpn/research/m3_01_09.htm
石の大きさが違うと、その隙間を利用する魚類は異なるのでしょうか？（国立研究開発法人 土木研究所 自然共生研究センター）|https://www.pwri.go.jp/team/kyousei/jpn/research/m3_h18_1.htm
カワヨシノボリの生態（大阪府立環境農林水産総合研究所）|https://www.knsk-osaka.jp/zukan/zukan_database/tansui/2150b2c26b1c855/6550b5bc69565c7.html
カマツカの生態（東京都建設局）|https://www.kensetsu.metro.tokyo.lg.jp/river/kankyo/ikimono/ikimono/sakana/500095
*/
    encyclopedia: {
      subtitle: "川底の\n微小生態系",
      title: "魚類",
      species: [
        {
          category: "魚類",
          name: "カジカ",
          scientificName: "Cottus pollux",
          latitude: "北緯約31°〜43°（温帯〜冷帯の一部）",
/*
Cottus polluxの分布情報（FishBase）|https://www.fishbase.se/summary/Cottus-pollux
カジカの分布と生態（国立科学博物館・日本産淡水魚類データベース）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/cottidae/031.html

カジカの生態と食性（長野県水産試験場）|https://www.pref.nagano.lg.jp/suisan/joho/sakanatachi/kajika.html
カジカの生息環境と生態（国土交通省 中国地方整備局・太田川河川事務所）|https://www.cgr.mlit.go.jp/ootagawa/Bio/fishes/index256.htm
Cottus polluxのミトコンドリアゲノムと系統関係（学術論文・2024年）|https://doi.org/10.1080/23802359.2023.2301014
*/
          description: "カジカは、日本や朝鮮半島南東部の河川に生息する淡水魚である。主に流れが速く、石や砂利の多い河川の上流から中流にかけて生活し、昼間は石の下や隙間に身を隠す。カゲロウやトビケラなどの水生昆虫を主な餌とし、暗くなると石の下から出て餌を探す。繁殖期には石の下面に卵を産み付け、雄が孵化するまで卵を保護する。",
          image: "../../../assets/River/EncyclopediaPage/CottusPollux.png"
        },
        {
          category: "魚類",
          name: "アカザ",
          scientificName: "Liobagrus reinii",
          latitude: "北緯約31°〜40°（温帯）",
/*
アカザの自然分布（国立環境研究所・侵入生物データベース）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50810.html
アカザの国内分布（国立科学博物館・日本産淡水魚類データベース）|https://www.kahaku.go.jp/research/db/zoology/uodas_freshdb/area/bagridae/002.html

アカザの形態・生態・食性（大阪府立環境農林水産総合研究所・淡水魚図鑑）|https://www.knsk-osaka.jp/zukan/zukan_database/tansui/2550b2c26477834/9550b578cdef63b.html
アカザの生息環境・繁殖生態（国立環境研究所・侵入生物データベース）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50810.html
アカザの食性・産卵期（岐阜県水産研究所・さかな図鑑）|https://www.fish.rd.pref.gifu.lg.jp/sakana/gyoshu/akaza.htm
*/
          description: "アカザは、日本の河川の上流から中流に生息する小型の淡水魚である。体は細長く赤褐色で、口の周囲には4対のひげを持つ。主に水がきれいで石の多い川底に生息し、昼間は石の隙間などに身を隠している。夜になると活動を始め、カゲロウやトビケラなどの水生昆虫を食べる。繁殖期には石の下に卵を産み付け、雄が孵化するまで卵を保護する。",
          image: "../../../assets/River/EncyclopediaPage/LiobagrusReinii.png"
        },
        {
          category: "魚類",
          name: "ゼゼラ",
          scientificName: "Biwia zezera",
          latitude: "北緯約33°〜36°（温帯）",
/*
ゼゼラの自然分布（国立環境研究所・侵入生物データベース）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50510.html
日本固有淡水魚ゼゼラの自然分布（国立科学博物館・魚類日本固有種目録）|https://www.kahaku.go.jp/research/activities/project/hotspot_japan/endemic_list/download/JEND_fish1802.pdf
ゼゼラの分布と国内移殖（大阪府立環境農林水産総合研究所・淡水魚図鑑）|https://www.knsk-osaka.jp/zukan/zukan_database/tansui/7550b2c27c3946f/6653867ff2338ac.html

ゼゼラの形態・生息環境・食性・繁殖生態（国立環境研究所・侵入生物データベース）|https://www.nies.go.jp/biodiversity/invasive/DB/detail/50510.html
ゼゼラの生態と繁殖期（岐阜県水産研究所・さかな図鑑）|https://www.fish.rd.pref.gifu.lg.jp/sakana/gyoshu/zezera.htm
ゼゼラの食性と繁殖行動（兵庫県・レッドデータブック）|https://www.kankyo.pref.hyogo.lg.jp/application/files/6315/0598/3807/14_.pdf
*/
          description: "ゼゼラは、日本の河川の下流域や湖、池などに生息する小型の淡水魚である。主に流れの緩やかな砂泥底で生活し、泥の表面にある藻類やデトリタス（生物の遺骸などからなる有機物）、小型の底生動物などを食べる。体は細長く、灰白色の体側には丸い暗色斑が並んでいる。繁殖期は春から夏にかけてで、雄は縄張りを形成し、ヨシなどの水生植物に産み付けられた卵を保護する。",
          image: "../../../assets/River/EncyclopediaPage/BiwiaZezera.png"
        },
        {
          category: "魚類",
          name: "ドンコ",
          scientificName: "Odontobutis obscura",
          latitude: "北緯約23°〜40°（亜熱帯〜温帯）",
/*
Odontobutis obscurusの世界分布（FishBase）|https://www.fishbase.se/summary/Odontobutis-obscurus
Odontobutis obscurusの東アジアにおける自然分布（学術論文・2022年）|https://pmc.ncbi.nlm.nih.gov/articles/PMC8967202/
ドンコの日本国内分布（国土交通省 中国地方整備局・太田川河川事務所）|https://www.cgr.mlit.go.jp/ootagawa/Bio/fishes/index270.htm

ドンコの生態・食性・生息環境（和歌山県立自然博物館）|https://www.shizenhaku.wakayama-c.ed.jp/goby_kishu_exp/goby_kishu_exp_12.html
ドンコの形態・食性・繁殖生態（国土交通省 中国地方整備局・弥栄ダム周辺の生き物）|https://www.cgr.mlit.go.jp/yasaka/ikimono/organism2018/pdf/yasaka_gyorui.pdf
ドンコの生息環境と繁殖行動（岐阜県・レッドデータブック）|https://www.pref.gifu.lg.jp/page/4444.html
*/
          description: "ドンコは、河川の中流から下流にかけて生息する肉食性の淡水魚である。頭部と口が大きく、ずんぐりとした体には暗褐色の斑紋が見られる。主に流れの緩やかな川底で生活し、昼間は石の陰や倒木の下などに身を隠す。夜になると活発に活動し、エビなどの甲殻類や小魚、水生昆虫を捕食する。繁殖期には雄が石や倒木の下面に産卵場所をつくり、雌が産み付けた卵を孵化するまで保護する。",
          image: "../../../assets/River/EncyclopediaPage/OdontobutisObscura.png"
        }
      ]
    }
  },

  /*수서곤충*/
  bug: {
    category: "水生昆虫",
    title: "水生昆虫",
    description: "川底の石の表面や隙間には、さまざまな水生昆虫の幼虫が生息している。ヒラタカゲロウ類の幼虫は、流れのある環境に適応した平たい体をもち、石の表面などで生活している。付着藻類などを餌として利用するものが多く、魚類などに捕食されることもあるため、河川の食物網において重要な役割を担っている。",
/*
川底は水生昆虫ハビタット（国立研究開発法人 土木研究所 自然共生研究センター）|https://www.pwri.go.jp/team/kyousei/jpn/research/m3_04_2.htm
ヒラタカゲロウの形態・生息環境・食性（国土交通省 東北地方整備局・北上川情報）|https://www.thr.mlit.go.jp/iwate/iport/kitakami/sizen/ikimono/inoc/hiratakage.html
エルモンヒラタカゲロウの生態と食性（国土交通省 中国地方整備局・太田川河川事務所）|https://www.cgr.mlit.go.jp/ootagawa/Bio/aquatic/index096.htm
森と川をつなぐ多様な川虫たち（国立研究開発法人 森林研究・整備機構 森林総合研究所）|https://www.ffpri.go.jp/snap/2022/6-kawamushi.html
水生昆虫の生態と河川生態系における役割（島根県・水生昆虫の観察）|https://www.pref.shimane.lg.jp/industry/suisan/shinkou/kawa_mizuumi/tomodachi/konchu01.html
*/
    encyclopedia: {
      subtitle: "川底の\n微小生態系",
      title: "水生昆虫",
      species: [
        {
          category: "水生昆虫",
          name: "オナガヒラタカゲロウ",
          scientificName: "Epeorus hiemalis",
          latitude: "北緯約31°〜41°（温帯）",
/*
オナガヒラタカゲロウの国内分布（むしナビ・ヒラタカゲロウ属の種一覧）|https://mushinavi.com/navi-insect/data-kagerou_hirata_l.htm
Epeorus hiemalisの朝鮮半島における分布記録の再検討（Bae・Yoon, A Revised Catalogue of the Ephemeroptera of Korea, 1997）|https://www.ephemeroptera-galactica.com/pubs/pub_b/pubbaey1997p43.pdf

オナガヒラタカゲロウの生息環境と水温条件（静岡県・沢の上流域の水生生物等の生息状況調査）|https://www.pref.shizuoka.jp/_res/projects/default_project/_page_/001/057/230/19kai_04_jrsiryo1-1.pdf
オナガヒラタカゲロウの羽化と生活史（富山市科学博物館・画像ライブラリ）|https://www.tsm.toyama.toyama.jp/images/public/detail/5631
ヒラタカゲロウ科の生態と食性（灘校生物研究部・水生昆虫検索チャート）|https://nbrc.client.jp/kasen/chart/kagerou/list/hirata/index.html
*/
          description: "オナガヒラタカゲロウは、主に河川の源流から上流にかけて生息する水生昆虫である。幼虫は平たい体をもち、流れの速い場所にある岩や石の表面で生活している。主に石の表面に付着した藻類などを食べ、河川の生態系では魚類などの餌にもなる。春になると水中から羽化し、亜成虫を経て成虫になる。成虫は餌を食べず、繁殖活動を行う。",
          image: "../../../assets/River/EncyclopediaPage/EpeorusHiemalis.png"
        },
        {
          category: "水生昆虫",
          name: "ユミモンヒラタカゲロウ",
          scientificName: "Epeorus nipponicus",
          latitude: "北緯約31°〜50°（温帯〜亜寒帯）",
/*
Epeorus nipponicusの東アジアにおける分布（Takayanagi・Yoshizawa, 2025・分類学的研究）|https://treatment.plazi.org/GgServer/html/C700DE52FFB9FFF2FF55FD5AFF64FD1F
ユミモンヒラタカゲロウの日本国内分布（むしナビ・ヒラタカゲロウ属）|https://mushinavi.com/navi-insect/data-kagerou_hirata_l.htm

ユミモンヒラタカゲロウの形態・生息環境・食性・羽化時期（兵庫県立人と自然の博物館・身近な川の水生昆虫を調べてみよう！）|https://www.hitohaku.jp/kawamushi/zukan/kagerou/yumimon.html
ヒラタカゲロウ科の幼虫の形態と食性（灘校生物研究部・水生昆虫検索チャート）|https://nbrc.client.jp/kasen/chart/kagerou/list/hirata/index.html
*/
          description: "ユミモンヒラタカゲロウは、河川の上流から中流にかけて生息する水生昆虫である。幼虫は平たい体をもち、流れの速い瀬にある石の表面を滑るように移動する。頭部の前方には特徴的なC字型の斑紋があり、尾は2本ある。主に石の表面に付着した藻類を食べながら成長し、6月から9月頃に羽化して成虫となる。河川の食物網では、魚類などの餌となる役割も担っている。",
          image: "../../../assets/River/EncyclopediaPage/EpeorusNipponicus.png"
        },
        {
          category: "水生昆虫",
          name: "タニヒラタカゲロウ",
          scientificName: "Epeorus napaeus",
          latitude: "北緯約31°〜41°（温帯）",
/*
タニヒラタカゲロウの国内分布（むしナビ・ヒラタカゲロウ属）|https://mushinavi.com/navi-insect/data-kagerou_hirata_l.htm
タニヒラタカゲロウの分布記録（京都府・自然環境目録2015）|https://www.pref.kyoto.jp/kankyo/mokuroku/bio/insect.html
タニヒラタカゲロウの生息記録（九州大学農学部附属演習林）|https://www.forest.kyushu-u.ac.jp/ホームページ/miyazaki/データベース/カゲロウ目

タニヒラタカゲロウの生息環境と幼虫の特徴（An Artless Riverside・ヒラタカゲロウ科）|https://tdragonflew.wixsite.com/an-artless-riverside/heptageniidae-2
タニヒラタカゲロウの羽化時期と生態（WILD-1・フライフィッシング解説）|https://www.wild1.co.jp/cms/notices/10489
ヒラタカゲロウ科の幼虫の形態と食性（灘校生物研究部・水生昆虫検索チャート）|https://nbrc.client.jp/kasen/chart/kagerou/list/hirata/index.html
タニヒラタカゲロウと近縁種の形態的特徴（国土交通省 中国地方整備局・太田川河川事務所）|https://www.cgr.mlit.go.jp/ootagawa/Bio/aquatic/index096.htm
*/
          description: "タニヒラタカゲロウは、主に山地の渓流に生息する水生昆虫である。幼虫は平たい体をもち、川底の石の表面や裏側で生活している。流れのある環境に適応しており、主に石の表面に付着した藻類などを食べながら成長する。早春になると羽化し、亜成虫を経て成虫になる。幼虫は魚類などの餌にもなり、河川の食物網の一部を担っている。",
          image: "../../../assets/River/EncyclopediaPage/EpeorusNapaeus.png"
        }
      ]
    }
  },

  /*갑각류*/
  crab: {
    category: "甲殻類",
    title: "川に生息する甲殻類",
    description: "河川には、カニやエビ、ザリガニなどの甲殻類が生息している。石の隙間や川底、水草の周辺など、種類によって異なる環境を利用して生活する。小さな動物や植物質、有機物などを餌として利用し、川の中の食物網や物質循環に関わっている。",
/*
サワガニの生息環境と食性（国土交通省 九州地方整備局・筑後川河川事務所）|https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/teisei/sawagani.html
ミナミヌマエビの生息環境と食性（国土交通省 九州地方整備局・筑後川河川事務所）|https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/02_yabe/teisei/minaminumaebi.html
スジエビの生息環境と食性（国土交通省 九州地方整備局・筑後川河川事務所）|https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/teisei/sujiebi.html
河川に生息する甲殻類の種類と特徴（国土交通省 関東地方整備局・霞ヶ浦河川事務所）|https://www.ktr.mlit.go.jp/kasumi/kasumi00072.html
河川の食物連鎖と生物間の関係（東京都建設局・東京の川にすむ生きもの）|https://www.kensetsu.metro.tokyo.lg.jp/river/kankyo/ikimono/gaiyou03
*/
    encyclopedia: {
      subtitle: "川底の\n微小生態系",
      title: "甲殻類",
      species: [
        {
          category: "甲殻類",
          name: "モクズガニ",
          scientificName: "Eriocheir japonica",
          latitude: "北緯約21°〜51°（亜熱帯〜亜寒帯）",
/*
モクズガニの世界分布（Crabs of Japan・Naturalis Biodiversity Center）|https://crabs-japan.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=34393
Eriocheir japonicaの自然分布（Smithsonian Environmental Research Center・NEMESIS）|https://invasions.si.edu/nemesis/species_summary/-360
モクズガニの分布と生態（京都府・レッドデータブック2015）|https://www.pref.kyoto.jp/kankyo/rdb/bio/db/cru0004.html

モクズガニの生息環境・食性・繁殖生態（国土交通省 九州地方整備局・筑後川河川事務所）|https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/02_yabe/teisei/mokuzugani.html
モクズガニの形態・生息環境・食性（東京都建設局・東京の川にすむ生きもの）|https://www.kensetsu.metro.tokyo.lg.jp/river/kankyo/ikimono/ikimono/doubutu/1680
モクズガニの成長と降河回遊（岡山県農林水産総合センター・水産研究所）|https://www.pref.okayama.lg.jp/page/402681.html
モクズガニの生息場所と生活史（島根大学・汽水域の生物目録）|https://www.esrec.shimane-u.ac.jp/_files/00299053/20230209catalog2.pdf
*/
          description: "モクズガニは、河川の上流から河口域にかけて広く生息する甲殻類である。はさみ脚に密生する毛が特徴で、川底の石の下や隙間などを利用して生活している。動物質を中心とした雑食性で、貝類や水生昆虫、魚の死骸などを食べる。成長期の多くを淡水域で過ごすが、繁殖期になると川を下り、河口付近の汽水域や海域で交尾・産卵する。海で生まれた幼生は成長後、稚ガニとなって川を遡上する。",
          image: "../../../assets/River/EncyclopediaPage/EriocheirJaponicus.png"
        },
        {
          category: "甲殻類",
          name: "ニホンザリガニ",
          scientificName: "Cambaroides japonicus",
          latitude: "北緯約40°〜45°（冷温帯〜亜寒帯）",
/*
ニホンザリガニの自然分布（札幌市円山動物園）|https://www.city.sapporo.jp/zoo/s077/191265.html
ニホンザリガニの国内分布と保全方針（一般社団法人 環境生態研究機構・2025年）|https://www.ecesj.com/contents/infomation/book/2025年3月版_ニホンザリガニ保全方針(最終).pdf
ニホンザリガニの自然分布と保全状況（九州大学農学部附属演習林）|https://www.forest.kyushu-u.ac.jp/2020/239

ニホンザリガニの生息環境・食性・繁殖生態（札幌市円山動物園）|https://www.city.sapporo.jp/zoo/s077/191265.html
ニホンザリガニの生態と保全状況（九州大学農学部附属演習林）|https://www.forest.kyushu-u.ac.jp/2020/239
ニホンザリガニの保護と外来ザリガニの影響（北海道・環境生活部自然環境局）|https://www.pref.hokkaido.lg.jp/ks/skn/alien/zarigani/zarigani_top.html
*/
          description: "ニホンザリガニは、北海道と東北地方北部に生息する日本固有の淡水性甲殻類である。主に水温が低く、水のきれいな河川の源流域や湧水のある場所に生息し、石や落ち葉、倒木の下などに身を隠して生活している。落ち葉などの有機物や水生昆虫を食べる雑食性で、河川の有機物の分解にも関わっている。秋に交尾し、翌春に雌が産卵すると、腹部に卵を抱えて孵化するまで保護する。生息環境の悪化や外来ザリガニの影響によって個体数が減少している。",
          image: "../../../assets/River/EncyclopediaPage/CambaroidesJaponicus.png"
        },
        {
          category: "甲殻類",
          name: "テナガエビ",
          scientificName: "Macrobrachium nipponense",
          latitude: "北緯約16°〜43°（熱帯〜温帯）",
/*
Macrobrachium nipponenseの自然分布（USGS・Nonindigenous Aquatic Species）|https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=3596
Macrobrachium nipponenseの原産地と移入地域（Plazi TreatmentBank・分類学研究）|https://treatment.plazi.org/GgServer/html/03EC878C5510CD482991685FFE982E0B
Macrobrachium nipponenseの東アジアにおける地理的分布と遺伝的構造（学術論文・2017年）|https://pmc.ncbi.nlm.nih.gov/articles/PMC5340376/

テナガエビの生息環境・行動・食性（東京都建設局・東京の川にすむ生きもの）|https://www.kensetsu.metro.tokyo.lg.jp/river/kankyo/ikimono/ikimono/doubutu/1592
テナガエビの形態・生息環境・食性（国土交通省 中国地方整備局・太田川河川事務所）|https://www.cgr.mlit.go.jp/ootagawa/Bio/shell/index310.htm
テナガエビの食性と繁殖期（国土交通省 中国地方整備局・弥栄ダム周辺の生き物）|https://www.cgr.mlit.go.jp/yasaka/ikimono/organism2018/b0004.htm
Macrobrachium nipponenseの繁殖・生活史と淡水適応（Chenほか・PLOS ONE、2015年）|https://doi.org/10.1371/journal.pone.0145927
*/
          description: "テナガエビは、河川の中流から下流、湖沼や汽水域などに生息する淡水性の甲殻類である。特に雄では第2胸脚が長く発達し、大きなはさみを持つことが特徴である。川底の石の隙間や水草の周辺などを生活場所とし、主に夜間に活動する。水生昆虫や小魚などの小動物、その死骸や有機物などを食べる雑食性である。繁殖期には雌が腹部に卵を抱え、孵化した幼生は水中で成長する。汽水域を利用する個体群がある一方、淡水域だけで生活史を完結する個体群も存在する。",
          image: "../../../assets/River/EncyclopediaPage/MacrobrachiumNipponense.png"
        },
      ]
    }
  }
};


/*한 페이지에 표시할 카드 수*/
const SPECIES_PER_PAGE = 4;

/*DOM 준비*/
document.addEventListener("DOMContentLoaded", () => {
  sceneRoot = document.querySelector("#scene-root");

  /*간단 설명창*/
  infoPanel = document.querySelector("#info-panel");
  infoCloseButton = document.querySelector("#info-close");
  infoCategory = document.querySelector("#info-category");
  infoTitle = document.querySelector("#info-title");
  infoDescription = document.querySelector("#info-description");

  /*도감*/
  encyclopediaButton = document.querySelector("#encyclopedia-button");
  encyclopediaModal = document.querySelector("#encyclopedia-modal");
  encyclopediaCloseButton = document.querySelector("#encyclopedia-close");
  encyclopediaSubtitle = document.querySelector("#encyclopedia-subtitle");
  encyclopediaTitle = document.querySelector("#encyclopedia-title");
  encyclopediaGrid = document.querySelector("#encyclopedia-grid");
  encyclopediaPagination = document.querySelector("#encyclopedia-pagination");

  /*기존 고사목 장식 요소*/
  encyclopediaBugSymbol = document.querySelector(".encyclopedia-symbol.bug");
  encyclopediaLarvaSymbol = document.querySelector(".encyclopedia-symbol.larva");

  /*개별 생물 상세*/
  speciesModal = document.querySelector("#species-modal");
  speciesCloseButton = document.querySelector("#species-close");
  speciesImage = document.querySelector("#species-image");
  speciesCategory = document.querySelector("#species-category");
  speciesName = document.querySelector("#species-name");
  speciesScientificName = document.querySelector("#species-scientific-name");
  speciesDescription = document.querySelector("#species-description");
  touchGuide = document.querySelector(".touch-guide");

  /*설명창 닫기*/
  if (infoCloseButton) {
    infoCloseButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeInfoPanel();
    });
  }

  /*설명창 배경 터치*/
  if (infoPanel) {
    infoPanel.addEventListener("click", (event) => {
      if (event.target === infoPanel) {
        closeInfoPanel();
      }
    });
  }

  /*도감 버튼*/
  if (encyclopediaButton) {
    encyclopediaButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openEncyclopedia();
    });
  }

  /*도감 닫기*/
  if (encyclopediaCloseButton) {
    encyclopediaCloseButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeEncyclopedia();
    });
  }

  /*도감 배경 터치*/
  if (encyclopediaModal) {
    encyclopediaModal.addEventListener("click", (event) => {
      if (event.target === encyclopediaModal) {
        closeEncyclopedia();
      }
    });
  }

  /*상세 팝업 닫기*/
  if (speciesCloseButton) {
    speciesCloseButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeSpeciesModal();
    });
  }

  /*상세 팝업 배경 터치*/
  if (speciesModal) {
    speciesModal.addEventListener("click", (event) => {
      if (event.target === speciesModal) {
        closeSpeciesModal();
      }
    });
  }

  /*히트박스 클릭 이벤트*/
  bindClickEvents();
});

/*설명창 열기*/
function openInfoPanel(part) {
  const info = objectInfo[part];
  if (
    !info ||
    !infoPanel ||
    !infoCategory ||
    !infoTitle ||
    !infoDescription
  ) {
    return;
  }

  selectedPart = part;
  encyclopediaPage = 0;
  infoCategory.textContent = info.category;
  infoTitle.textContent = info.title;
  infoDescription.textContent = info.description;

  /*중앙 터치 가이드 숨김*/
  if (touchGuide) {
    touchGuide.classList.add("is-hidden");
  }
  infoPanel.classList.add("is-open");
  infoPanel.setAttribute("aria-hidden", "false");

  /*도감 버튼 표시*/
  if (encyclopediaButton) {
    const hasEncyclopedia =
      info.hasEncyclopedia !== false && !!info.encyclopedia;
    encyclopediaButton.classList.toggle("is-visible", hasEncyclopedia);
    encyclopediaButton.setAttribute(
      "aria-hidden",
      hasEncyclopedia ? "false" : "true"
    );
  }
}

/*설명창 닫기*/
function closeInfoPanel() {
  if (infoPanel) {
    infoPanel.classList.remove("is-open");
    infoPanel.setAttribute("aria-hidden", "true");
  }
  if (encyclopediaButton) {
    encyclopediaButton.classList.remove("is-visible");
    encyclopediaButton.setAttribute("aria-hidden", "true");
  }
  closeSpeciesModal();
  closeEncyclopedia();
  if (touchGuide) {
    touchGuide.classList.remove("is-hidden");
  }
  selectedPart = null;
  encyclopediaPage = 0;
}

/*도감 열기*/
function openEncyclopedia() {
  if (!selectedPart) return;

  const encyclopedia = objectInfo[selectedPart]?.encyclopedia;
  if (
    !encyclopedia ||
    !encyclopediaModal ||
    !encyclopediaSubtitle ||
    !encyclopediaTitle
  ) {
    return;
  }

  encyclopediaSubtitle.textContent = encyclopedia.subtitle;
  encyclopediaTitle.textContent = encyclopedia.title;

  /*선택한 생물에 해당하는 도감 장식 표시*/
  document.querySelectorAll(".encyclopedia-symbol").forEach((symbol) => {
    symbol.classList.toggle(
      "is-hidden",
      !symbol.classList.contains(selectedPart)
    );
  });

  encyclopediaPage = 0;
  renderEncyclopediaPage();
  encyclopediaModal.classList.add("is-open");
  encyclopediaModal.setAttribute("aria-hidden", "false");
}

/*도감 닫기*/
function closeEncyclopedia() {
  if (!encyclopediaModal) return;
  closeSpeciesModal();
  encyclopediaModal.classList.remove("is-open");
  encyclopediaModal.setAttribute("aria-hidden", "true");
}

/*도감 페이지 렌더링*/
function renderEncyclopediaPage() {
  if (!selectedPart || !encyclopediaGrid || !encyclopediaPagination) {
    return;
  }

  const species = objectInfo[selectedPart]?.encyclopedia?.species || [];
  const pageCount = Math.max(
    1,
    Math.ceil(species.length / SPECIES_PER_PAGE)
  );
  encyclopediaPage = Math.min(
    Math.max(encyclopediaPage, 0),
    pageCount - 1
  );

  const startIndex = encyclopediaPage * SPECIES_PER_PAGE;
  const pageSpecies = species.slice(
    startIndex,
    startIndex + SPECIES_PER_PAGE
  );
  encyclopediaGrid.innerHTML = "";

  pageSpecies.forEach((speciesItem) => {
    /*카드*/
    const card = document.createElement("button");
    card.type = "button";
    card.className = "encyclopedia-species-card";

    /*이미지*/
    const image = document.createElement("img");
    image.className = "encyclopedia-species-image";
    if (speciesItem.image) {
      image.src = speciesItem.image;
    } else {
      image.removeAttribute("src");
      image.style.visibility = "hidden";
    }
    image.alt = speciesItem.name;

    /*생물 이름*/
    const name = document.createElement("p");
    name.className = "encyclopedia-species-name";
    name.textContent = speciesItem.name;

    /*학명*/
    const scientificName = document.createElement("p");
    scientificName.className = "encyclopedia-species-scientific";
    scientificName.textContent = speciesItem.scientificName;

    card.append(image, name, scientificName);

    /*카드 선택*/
    card.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openSpeciesModal(speciesItem);
    });
    encyclopediaGrid.appendChild(card);
  });

  /*2×2 레이아웃 유지*/
  while (encyclopediaGrid.children.length < SPECIES_PER_PAGE) {
    const empty = document.createElement("div");
    empty.setAttribute("aria-hidden", "true");
    encyclopediaGrid.appendChild(empty);
  }
  renderPagination(pageCount);
}

/*페이지 점 생성*/
function renderPagination(pageCount) {
  if (!encyclopediaPagination) return;

  encyclopediaPagination.innerHTML = "";
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "encyclopedia-page-dot";
    dot.setAttribute("aria-label", `${pageIndex + 1}ページ`);

    if (pageIndex === encyclopediaPage) {
      dot.classList.add("is-active");
      dot.setAttribute("aria-current", "page");
    }

    dot.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      encyclopediaPage = pageIndex;
      renderEncyclopediaPage();
    });
    encyclopediaPagination.appendChild(dot);
  }
}

/*개별 생물 상세 팝업*/
function openSpeciesModal(speciesItem) {
  if (
    !speciesItem ||
    !speciesModal ||
    !speciesImage ||
    !speciesCategory ||
    !speciesName ||
    !speciesScientificName ||
    !speciesDescription
  ) {
    return;
  }

  /*이미지*/
  if (speciesItem.image) {
    speciesImage.src = speciesItem.image;
    speciesImage.style.visibility = "visible";
  } else {
    speciesImage.removeAttribute("src");
    speciesImage.style.visibility = "hidden";
  }
  speciesImage.alt = speciesItem.name;

  /*텍스트*/
  speciesCategory.textContent = speciesItem.category;
  speciesName.textContent = speciesItem.name;
  speciesScientificName.textContent = speciesItem.scientificName;

  /*위도 표시*/
  const oldLatitude = document.querySelector("#species-latitude");

  if (oldLatitude) {
    oldLatitude.remove();
  }

  const latitude = document.createElement("p");
  latitude.id = "species-latitude";
  latitude.className = "species-latitude";

  latitude.textContent = speciesItem.latitude
    ? `生息緯度：${speciesItem.latitude}`
    : "生息緯度：資料未登録";

  speciesScientificName.insertAdjacentElement(
    "afterend",
    latitude
  );

  speciesDescription.textContent = speciesItem.description;
  speciesModal.classList.add("is-open");
  speciesModal.setAttribute("aria-hidden", "false");
}

/*개별 생물 상세 닫기*/
function closeSpeciesModal() {
  if (!speciesModal) return;
  speciesModal.classList.remove("is-open");
  speciesModal.setAttribute("aria-hidden", "true");
}

/*AR 히트박스 클릭 이벤트*/
function bindClickEvents() {
  document.querySelectorAll(".clickable").forEach((object) => {
    object.removeEventListener("click", handleObjectClick);
    object.addEventListener("click", handleObjectClick);
  });
}

function handleObjectClick(event) {
  if (gestureActive || blockObjectClick) {
    event.stopPropagation?.();
    return;
  }
  if (infoPanel && infoPanel.classList.contains("is-open")) {
    return;
  }

  const object = event.currentTarget;
  const part = object.dataset.part || object.getAttribute("data-part");
  if (!part) return;

  console.log("Clicked:", part);
  openInfoPanel(part);
}

/*두 손가락 거리 계산*/
function getTouchDistance(touch1, touch2) {
  const deltaX = touch2.clientX - touch1.clientX;
  const deltaY = touch2.clientY - touch1.clientY;
  return Math.hypot(deltaX, deltaY);
}

/*두 손가락 중심 계산*/
function getTouchCenter(touch1, touch2) {
  return {
    x: (touch1.clientX + touch2.clientX) / 2,
    y: (touch1.clientY + touch2.clientY) / 2
  };
}

/*두 손가락 제스처 시작*/
document.addEventListener(
  "touchstart",
  (event) => {
    /*설명창이 열려 있으면 차단*/
    if (infoPanel && infoPanel.classList.contains("is-open")) {
      return;
    }

    /*도감이 열려 있으면 차단*/
    if (
      encyclopediaModal &&
      encyclopediaModal.classList.contains("is-open")
    ) {
      return;
    }

    /*상세 팝업이 열려 있으면 차단*/
    if (speciesModal && speciesModal.classList.contains("is-open")) {
      return;
    }
    if (event.touches.length !== 2 || !sceneRoot) {
      return;
    }

    event.preventDefault();
    gestureActive = true;
    blockObjectClick = true;
    if (blockClickTimer) {
      clearTimeout(blockClickTimer);
      blockClickTimer = null;
    }

    const touch1 = event.touches[0];
    const touch2 = event.touches[1];
    startDistance = getTouchDistance(touch1, touch2);
    startCenter = getTouchCenter(touch1, touch2);

    const currentScale = sceneRoot.getAttribute("scale");
    const currentPosition = sceneRoot.getAttribute("position");
    if (currentScale) {
      startScale = currentScale.x;
    }
    if (currentPosition) {
      startPosition = {
        x: currentPosition.x,
        y: currentPosition.y,
        z: currentPosition.z
      };
    }
  },
  { passive: false }
);

/*두 손가락 확대 + 이동*/
document.addEventListener(
  "touchmove",
  (event) => {
    if (!gestureActive || event.touches.length !== 2 || !sceneRoot) {
      return;
    }

    event.preventDefault();
    const touch1 = event.touches[0];
    const touch2 = event.touches[1];
    const currentDistance = getTouchDistance(touch1, touch2);
    const currentCenter = getTouchCenter(touch1, touch2);

    /*확대·축소*/
    if (startDistance > 0) {
      const scaleRatio = currentDistance / startDistance;
      const newScale = Math.min(
        Math.max(startScale * scaleRatio, 15),
        100
      );
      sceneRoot.setAttribute(
        "scale",
        `${newScale} ${newScale} ${newScale}`
      );
    }

    /*이동*/
    const deltaX = currentCenter.x - startCenter.x;
    const deltaY = currentCenter.y - startCenter.y;
    const moveSensitivity = 0.5;
    const newX = startPosition.x + deltaX * moveSensitivity;
    const newY = startPosition.y - deltaY * moveSensitivity;
    sceneRoot.setAttribute(
      "position",
      `${newX} ${newY} ${startPosition.z}`
    );
  },
  { passive: false }
);

/*제스처 종료*/
document.addEventListener(
  "touchend",
  (event) => {
    if (gestureActive && event.touches.length < 2) {
      gestureActive = false;
      blockClickTimer = setTimeout(() => {
        blockObjectClick = false;
        blockClickTimer = null;
      }, 350);
    }
  },
  { passive: false }
);

/*제스처 취소*/
document.addEventListener(
  "touchcancel",
  () => {
    gestureActive = false;
    blockClickTimer = setTimeout(() => {
      blockObjectClick = false;
      blockClickTimer = null;
    }, 350);
  },
  { passive: false }
);


/*자연 분포 위도*/
/*
const naturalLatitudeData = {
  "Schizophyllum commune": {
    latitude: null,
    distribution: "南極大陸を除く世界各地"
  },
  "Carabus insulicola": {
    latitude: null,
    distribution: "日本の本州中部以北を中心に分布"
  }
};
*/

/*위도 표시*/
/*
function updateSpeciesLatitude(speciesItem) {
  const data =
    naturalLatitudeData[speciesItem.scientificName];
  const latitude =
    data?.latitude || "緯度範囲は未確定";
  return latitude;
}
*/