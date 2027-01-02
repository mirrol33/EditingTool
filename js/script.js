
// ===================================
// 1. HTML 요소 가져오기
// ===================================

// 기본 입력
const titleInput = document.getElementById("titleInput");
const descInput = document.getElementById("descInput");
const imageInput = document.getElementById("imageInput");

// 미리보기 요소
const previewTitle = document.getElementById("previewTitle");
const previewDesc = document.getElementById("previewDesc");
const bannerImage = document.getElementById("bannerImage");
const previewShopButton = document.getElementById("previewShopButton");
const shopPreview = document.getElementById("shopPreview");

// 선택 정보
const selectedElement = document.getElementById("selectedElement");

// 화면 전환 및 초기화 버튼
const pcButton = document.getElementById("pcButton");
const mobileButton = document.getElementById("mobileButton");
const resetButton = document.getElementById("resetButton");

// 요소 관리 버튼
const addTextButton = document.getElementById("addTextButton");
const addButtonElement = document.getElementById("addButtonElement");
const duplicateElementButton = document.getElementById("duplicateElementButton");
const deleteElementButton = document.getElementById("deleteElementButton");

// 스타일 편집
const propertyEditor = document.getElementById("propertyEditor");

const fontSizeInput = document.getElementById("fontSizeInput");
const fontColorInput = document.getElementById("fontColorInput");
const fontWeightInput = document.getElementById("fontWeightInput");
const backgroundColorInput = document.getElementById("backgroundColorInput");
const backgroundOpacityInput = document.getElementById("backgroundOpacityInput");

const fontSizeValue = document.getElementById("fontSizeValue");
const backgroundOpacityValue = document.getElementById("backgroundOpacityValue");

const styleResetButton = document.getElementById("styleResetButton");

// 버튼 편집
const buttonEditorGroup = document.getElementById("buttonEditorGroup");
const buttonTextInput = document.getElementById("buttonTextInput");
const buttonLinkInput = document.getElementById("buttonLinkInput");
const buttonLinkTarget = document.getElementById("buttonLinkTarget");


// ===================================
// 2. 기본 데이터
// ===================================

const defaultData = {
  title: "새로운 시즌을 만나보세요",
  desc: "일상에 특별함을 더하는 새로운 컬렉션",
  image: bannerImage.src,
  buttonLink: "#",
};

const defaultStyles = new Map();

[previewTitle, previewDesc, previewShopButton].forEach((element) => {
  defaultStyles.set(element, element.getAttribute("style"));
});

// 현재 선택된 요소
let currentSelected = null;

// 업로드 이미지 URL
let uploadedImageUrl = null;


// ===================================
// 3. 공통 함수
// ===================================

// RGB 색상을 HEX로 변환
function rgbToHex(color) {
  const values = color.match(/\d+/g);

  if (!values || values.length < 3) {
    return "#ffffff";
  }

  return (
    "#" +
    values
      .slice(0, 3)
      .map((value) => {
        return Number(value).toString(16).padStart(2, "0");
      })
      .join("")
  );
}

// 텍스트 앞뒤 공백만 제거
function cleanText(element) {
  return element.textContent.trim();
}

// 스타일 편집 가능 여부
function isStyleEditable(element) {
  if (!element) return false;

  return [
    "title",
    "description",
    "shopButton",
    "customText",
    "customButton",
  ].includes(element.dataset.type);
}

// 버튼 요소인지 확인
function isButtonElement(element) {
  if (!element) return false;

  return (
    element.dataset.type === "shopButton" ||
    element.dataset.type === "customButton"
  );
}


// ===================================
// 4. 스타일 컨트롤 비활성화
// ===================================

function setStyleControlsDisabled(disabled) {
  [
    fontSizeInput,
    fontColorInput,
    fontWeightInput,
    backgroundColorInput,
    backgroundOpacityInput,
    styleResetButton,
  ].forEach((control) => {
    control.disabled = disabled;
  });
}


// ===================================
// 5. 스타일 불러오기
// ===================================

function loadStyleControls(element) {
  if (!isStyleEditable(element)) {
    setStyleControlsDisabled(true);
    return;
  }

  setStyleControlsDisabled(false);

  const style = window.getComputedStyle(element);

  // 글자 크기
  const fontSize = parseInt(style.fontSize, 10) || 20;

  fontSizeInput.value = Math.min(80, Math.max(12, fontSize));
  fontSizeValue.textContent = `${fontSize}px`;

  // 글자 색상
  fontColorInput.value = rgbToHex(style.color);

  // 글자 굵기
  fontWeightInput.value = style.fontWeight;

  // 배경색
  backgroundColorInput.value = rgbToHex(style.backgroundColor);

  // 배경 투명도
  const backgroundValues = style.backgroundColor.match(/[\d.]+/g);

  let opacity = 0;

  if (backgroundValues && backgroundValues.length >= 4) {
    opacity = Math.round(Number(backgroundValues[3]) * 100);
  } else if (
    backgroundValues &&
    backgroundValues.length === 3 &&
    style.backgroundColor !== "transparent"
  ) {
    opacity = 100;
  }

  backgroundOpacityInput.value = opacity;
  backgroundOpacityValue.textContent = `${opacity}%`;
}


// ===================================
// 6. 요소 선택
// ===================================

function selectElement(element) {
  // 기존 선택 해제
  document.querySelectorAll(".editable-element.selected").forEach((item) => {
    item.classList.remove("selected");
  });

  // 입력창 편집 표시 초기화
  titleInput.classList.remove("editing");
  descInput.classList.remove("editing");

  currentSelected = element;

  // 선택된 요소가 없는 경우
  if (!element) {
    selectedElement.textContent = "선택되지 않음";

    titleInput.value = "";
    descInput.value = "";

    buttonTextInput.value = "";
    buttonLinkInput.value = "";
    buttonLinkTarget.value = "_self";

    buttonEditorGroup.hidden = true;

    setStyleControlsDisabled(true);

    return;
  }

  element.classList.add("selected");

  const typeNames = {
    title: "메인 제목",
    description: "메인 설명",
    image: "배너 이미지",
    shopButton: "SHOP NOW 버튼",
    customText: "추가 텍스트",
    customButton: "추가 버튼",
  };

  selectedElement.textContent =
    typeNames[element.dataset.type] || "기타 요소";

  // 제목 선택
  if (element.dataset.type === "title") {
    titleInput.value = cleanText(element);
    titleInput.classList.add("editing");
  }

  // 설명 선택
  if (element.dataset.type === "description") {
    descInput.value = cleanText(element);
    descInput.classList.add("editing");
  }

  // 버튼 선택
  const isButton = isButtonElement(element);

  buttonEditorGroup.hidden = !isButton;

  if (isButton) {
    buttonTextInput.value = element.textContent.trim();

    buttonLinkInput.value =
      element.tagName === "A"
        ? element.getAttribute("href") || ""
        : element.dataset.link || "";

    buttonLinkTarget.value =
      element.tagName === "A"
        ? element.getAttribute("target") || "_self"
        : element.dataset.linkTarget || "_self";
  }

  // 스타일 불러오기
  loadStyleControls(element);
}


// ===================================
// 7. 스타일 적용
// ===================================

function applyElementStyle() {
  if (!isStyleEditable(currentSelected)) {
    return;
  }

  const fontSize = fontSizeInput.value;
  const fontColor = fontColorInput.value;
  const fontWeight = fontWeightInput.value;
  const backgroundColor = backgroundColorInput.value;
  const opacity = Number(backgroundOpacityInput.value) / 100;

  currentSelected.style.fontSize = `${fontSize}px`;
  currentSelected.style.color = fontColor;
  currentSelected.style.fontWeight = fontWeight;

  const red = parseInt(backgroundColor.slice(1, 3), 16);
  const green = parseInt(backgroundColor.slice(3, 5), 16);
  const blue = parseInt(backgroundColor.slice(5, 7), 16);

  currentSelected.style.backgroundColor =
    `rgba(${red}, ${green}, ${blue}, ${opacity})`;

  fontSizeValue.textContent = `${fontSize}px`;
  backgroundOpacityValue.textContent =
    `${backgroundOpacityInput.value}%`;
}


// ===================================
// 8. 스타일 입력 이벤트
// ===================================

[
  fontSizeInput,
  fontColorInput,
  fontWeightInput,
  backgroundColorInput,
  backgroundOpacityInput,
].forEach((input) => {
  input.addEventListener("input", applyElementStyle);
});


// ===================================
// 9. 스타일 초기화
// ===================================

styleResetButton.addEventListener("click", () => {
  if (!isStyleEditable(currentSelected)) {
    return;
  }

  const defaultStyle = defaultStyles.get(currentSelected);

  if (defaultStyle === undefined || defaultStyle === null) {
    currentSelected.removeAttribute("style");
  } else {
    currentSelected.setAttribute("style", defaultStyle);
  }

  loadStyleControls(currentSelected);
});


// ===================================
// 10. 메인 제목 편집
// ===================================

titleInput.addEventListener("click", () => {
  if (!currentSelected || currentSelected.dataset.type !== "title") {
    selectElement(previewTitle);
  }
});

titleInput.addEventListener("input", () => {
  if (currentSelected && currentSelected.dataset.type === "title") {
    currentSelected.textContent = titleInput.value;
  }
});


// ===================================
// 11. 메인 설명 편집
// ===================================

descInput.addEventListener("click", () => {
  if (!currentSelected || currentSelected.dataset.type !== "description") {
    selectElement(previewDesc);
  }
});

descInput.addEventListener("input", () => {
  if (
    currentSelected &&
    currentSelected.dataset.type === "description"
  ) {
    currentSelected.textContent = descInput.value;
  }
});


// ===================================
// 12. 배너 이미지 업로드
// ===================================

imageInput.addEventListener("click", () => {
  selectElement(bannerImage);
});

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("이미지 파일만 업로드할 수 있습니다.");
    imageInput.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("이미지 크기는 5MB 이하만 가능합니다.");
    imageInput.value = "";
    return;
  }

  if (uploadedImageUrl) {
    URL.revokeObjectURL(uploadedImageUrl);
  }

  uploadedImageUrl = URL.createObjectURL(file);

  bannerImage.src = uploadedImageUrl;
});


// ===================================
// 13. PC 미리보기
// ===================================

pcButton.addEventListener("click", () => {
  shopPreview.classList.remove("mobile");

  pcButton.classList.add("active");
  mobileButton.classList.remove("active");
});


// ===================================
// 14. 모바일 미리보기
// ===================================

mobileButton.addEventListener("click", () => {
  shopPreview.classList.add("mobile");

  mobileButton.classList.add("active");
  pcButton.classList.remove("active");
});


// ===================================
// 15. 요소 추가
// ===================================

function addNewElement(type) {
  if (!currentSelected) {
    alert("먼저 미리보기에서 기준이 될 요소를 선택해 주세요.");
    return;
  }

  const element = document.createElement(
    type === "text" ? "p" : "button"
  );

  element.id = `custom-${Date.now()}`;

  element.classList.add(
    "editable-element",
    type === "text"
      ? "custom-text-element"
      : "custom-button-element"
  );

  element.dataset.type =
    type === "text" ? "customText" : "customButton";

  if (type === "text") {
    element.textContent = "새로운 텍스트";
  } else {
    element.textContent = "버튼";
    element.type = "button";
    element.dataset.link = "";
    element.dataset.linkTarget = "_self";
  }

  const bannerText = document.querySelector(".banner-text");

  if (!bannerText) {
    alert("텍스트 영역을 찾을 수 없습니다.");
    return;
  }

  bannerText.appendChild(element);

  selectElement(element);
}


// ===================================
// 16. 텍스트 추가
// ===================================

addTextButton.addEventListener("click", () => {
  addNewElement("text");
});


// ===================================
// 17. 버튼 추가
// ===================================

addButtonElement.addEventListener("click", () => {
  addNewElement("button");
});


// ===================================
// 18. 요소 복제
// ===================================

duplicateElementButton.addEventListener("click", () => {
  if (!currentSelected) {
    alert("복제할 요소를 먼저 선택해 주세요.");
    return;
  }

  const clone = currentSelected.cloneNode(true);

  clone.id = `custom-${Date.now()}`;

  clone.classList.remove("selected");

  // 복제 요소 구분
  clone.dataset.duplicated = "true";

  currentSelected.after(clone);

  selectElement(clone);
});


// ===================================
// 19. 요소 삭제
// ===================================

deleteElementButton.addEventListener("click", () => {
  if (!currentSelected) {
    alert("삭제할 요소를 먼저 선택해 주세요.");
    return;
  }

  const protectedElements = [
    previewTitle,
    previewDesc,
    bannerImage,
    previewShopButton,
  ];

  // 기본 요소는 삭제할 수 없음
  if (protectedElements.includes(currentSelected)) {
    alert("기본 쇼핑몰 요소는 삭제할 수 없습니다.");
    return;
  }

  currentSelected.remove();

  selectElement(null);
});


// ===================================
// 20. 미리보기 요소 선택
// ===================================

shopPreview.addEventListener("click", (event) => {
  const element = event.target.closest(".editable-element");

  if (!element || !shopPreview.contains(element)) {
    return;
  }

  // SHOP NOW 링크 이동 방지
  if (element.dataset.type === "shopButton") {
    event.preventDefault();
  }

  // 추가 버튼 링크 이동 방지: 편집 모드에서 선택 우선
  if (element.dataset.type === "customButton") {
    event.preventDefault();
  }

  selectElement(element);

  // 이미지 클릭 시 파일 선택
  if (element.dataset.type === "image") {
    imageInput.click();
  }
});


// ===================================
// 21. 키보드로 요소 선택
// ===================================

shopPreview.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const element = event.target.closest(".editable-element");

  if (!element || !shopPreview.contains(element)) {
    return;
  }

  event.preventDefault();

  selectElement(element);

  if (element.dataset.type === "image") {
    imageInput.click();
  }
});


// ===================================
// 22. 버튼 링크 편집
// ===================================

function applyButtonLink() {
  if (!isButtonElement(currentSelected)) {
    return;
  }

  const link = buttonLinkInput.value.trim();
  const target = buttonLinkTarget.value;

  if (!link) {
    if (currentSelected.tagName === "A") {
      currentSelected.setAttribute("href", "#");
      currentSelected.setAttribute("target", "_self");
      currentSelected.removeAttribute("rel");
    } else {
      currentSelected.dataset.link = "";
      currentSelected.dataset.linkTarget = target;
    }

    return;
  }

  try {
    // 상대경로, 절대경로 모두 허용
    const url = new URL(link, window.location.href);

    if (!["http:", "https:"].includes(url.protocol)) {
      alert("http 또는 https 주소만 입력할 수 있습니다.");
      return;
    }

    if (currentSelected.tagName === "A") {
      currentSelected.setAttribute("href", url.href);
      currentSelected.setAttribute("target", target);

      if (target === "_blank") {
        currentSelected.setAttribute(
          "rel",
          "noopener noreferrer"
        );
      } else {
        currentSelected.removeAttribute("rel");
      }
    } else {
      currentSelected.dataset.link = url.href;
      currentSelected.dataset.linkTarget = target;
    }
  } catch {
    alert("올바른 링크 주소를 입력해 주세요.");
  }
}

buttonLinkInput.addEventListener("change", applyButtonLink);
buttonLinkTarget.addEventListener("change", applyButtonLink);


// ===================================
// 23. 버튼 텍스트 변경
// ===================================

buttonTextInput.addEventListener("input", () => {
  if (!isButtonElement(currentSelected)) {
    return;
  }

  currentSelected.textContent = buttonTextInput.value;
});


// ===================================
// 24. 상단 헤더 편집 기능
// ===================================

// 헤더 요소
const logoInput = document.getElementById("logoInput");
const removeLogoButton = document.getElementById("removeLogoButton");

const logoWidthInput = document.getElementById("logoWidthInput");
const logoWidthValue = document.getElementById("logoWidthValue");
const logoTextInput = document.getElementById("logoTextInput");

const previewLogoImage = document.getElementById("previewLogoImage");
const previewLogoText = document.getElementById("previewLogoText");

const categoryNameInput = document.getElementById("categoryNameInput");
const categoryLinkInput = document.getElementById("categoryLinkInput");
const addCategoryButton = document.getElementById("addCategoryButton");

const categoryList = document.getElementById("categoryList");
const previewCategoryMenu = document.getElementById("previewCategoryMenu");

// 기본 카테고리
const defaultCategories = [
  { name: "NEW", link: "#" },
  { name: "BEST", link: "#" },
  { name: "SHOP", link: "#" },
  { name: "ABOUT", link: "#" },
];

let categories = defaultCategories.map((category) => ({
  ...category,
}));

let editingCategoryIndex = null;
let uploadedLogoUrl = null;


// ===================================
// 25. 로고 텍스트 변경
// ===================================

logoTextInput.addEventListener("input", () => {
  previewLogoText.textContent = logoTextInput.value;
});


// ===================================
// 26. 로고 이미지 업로드
// ===================================

logoInput.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("이미지 파일만 업로드할 수 있습니다.");
    logoInput.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("이미지 크기는 5MB 이하만 가능합니다.");
    logoInput.value = "";
    return;
  }

  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
  }

  uploadedLogoUrl = URL.createObjectURL(file);

  previewLogoImage.src = uploadedLogoUrl;
  previewLogoImage.hidden = false;

  previewLogoText.hidden = true;
});


// ===================================
// 27. 로고 이미지 삭제
// ===================================

removeLogoButton.addEventListener("click", () => {
  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
    uploadedLogoUrl = null;
  }

  logoInput.value = "";

  previewLogoImage.removeAttribute("src");
  previewLogoImage.hidden = true;

  previewLogoText.hidden = false;
});


// ===================================
// 28. 로고 크기 조절
// ===================================

logoWidthInput.addEventListener("input", () => {
  const width = Number(logoWidthInput.value);

  previewLogoImage.style.width = `${width}px`;

  logoWidthValue.textContent = `${width}px`;
});


// ===================================
// 29. 카테고리 메뉴 미리보기
// ===================================

function renderCategoryMenu() {
  previewCategoryMenu.innerHTML = "";

  categories.forEach((category) => {
    const link = document.createElement("a");

    link.textContent = category.name;
    link.href = category.link || "#";

    previewCategoryMenu.appendChild(link);
  });
}


// ===================================
// 30. 카테고리 편집 목록 표시
// ===================================

function renderCategoryList() {
  categoryList.innerHTML = "";

  categories.forEach((category, index) => {
    const item = document.createElement("div");

    item.className = "category-editor-item";

    const name = document.createElement("span");
    name.textContent = category.name;

    const actions = document.createElement("div");
    actions.className = "category-editor-actions";

    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.textContent = "수정";
    editButton.dataset.action = "edit";
    editButton.dataset.index = index;

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.index = index;

    actions.append(editButton, deleteButton);
    item.append(name, actions);

    categoryList.appendChild(item);
  });
}


// ===================================
// 31. 카테고리 추가 및 수정
// ===================================

addCategoryButton.addEventListener("click", () => {
  const name = categoryNameInput.value.trim();
  const link = categoryLinkInput.value.trim();

  if (!name) {
    alert("카테고리 이름을 입력해 주세요.");
    categoryNameInput.focus();
    return;
  }

  if (link) {
    try {
      const url = new URL(link, window.location.origin);

      if (!["http:", "https:"].includes(url.protocol)) {
        alert("올바른 링크 주소를 입력해 주세요.");
        return;
      }
    } catch {
      alert("올바른 링크 주소를 입력해 주세요.");
      return;
    }
  }

  const newCategory = {
    name,
    link: link || "#",
  };

  if (editingCategoryIndex !== null) {
    categories[editingCategoryIndex] = newCategory;

    editingCategoryIndex = null;
    addCategoryButton.textContent = "+ 카테고리 추가";
  } else {
    categories.push(newCategory);
  }

  categoryNameInput.value = "";
  categoryLinkInput.value = "";

  renderCategoryMenu();
  renderCategoryList();
});


// ===================================
// 32. 카테고리 수정 및 삭제
// ===================================

categoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (!categories[index]) return;

  if (action === "edit") {
    categoryNameInput.value = categories[index].name;
    categoryLinkInput.value = categories[index].link;

    editingCategoryIndex = index;

    addCategoryButton.textContent = "카테고리 수정";

    categoryNameInput.focus();
  }

  if (action === "delete") {
    categories.splice(index, 1);

    if (editingCategoryIndex === index) {
      editingCategoryIndex = null;

      categoryNameInput.value = "";
      categoryLinkInput.value = "";

      addCategoryButton.textContent = "+ 카테고리 추가";
    } else if (
      editingCategoryIndex !== null &&
      editingCategoryIndex > index
    ) {
      editingCategoryIndex--;
    }

    renderCategoryMenu();
    renderCategoryList();
  }
});


// ===================================
// 33. 헤더 초기화
// ===================================

function resetHeader() {
  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
    uploadedLogoUrl = null;
  }

  logoInput.value = "";

  previewLogoImage.removeAttribute("src");
  previewLogoImage.hidden = true;
  previewLogoImage.removeAttribute("style");

  previewLogoText.hidden = false;
  previewLogoText.textContent = "MOA.";

  logoTextInput.value = "MOA.";

  logoWidthInput.value = 120;
  logoWidthValue.textContent = "120px";

  categories = defaultCategories.map((category) => ({
    ...category,
  }));

  categoryNameInput.value = "";
  categoryLinkInput.value = "";

  editingCategoryIndex = null;

  addCategoryButton.textContent = "+ 카테고리 추가";

  renderCategoryMenu();
  renderCategoryList();
}


// ===================================
// 34. 헤더 최초 출력
// ===================================

renderCategoryMenu();
renderCategoryList();


// ===================================
// 35. 상품 진열 영역 편집
// ===================================

// 상품 영역 제목 및 설명
const productSectionTitle = document.getElementById("productSectionTitle");
const productSectionDesc = document.getElementById("productSectionDesc");

// 상품명 스타일
const productNameFontSize = document.getElementById("productNameFontSize");
const productNameFontSizeValue = document.getElementById("productNameFontSizeValue");
const productNameColor = document.getElementById("productNameColor");

// 상품 가격 스타일
const productPriceFontSize = document.getElementById("productPriceFontSize");
const productPriceFontSizeValue = document.getElementById("productPriceFontSizeValue");
const productPriceColor = document.getElementById("productPriceColor");

// 상품 미리보기
const previewProductTitle = document.getElementById("previewProductTitle");
const previewProductDesc = document.getElementById("previewProductDesc");
const productGrid = document.getElementById("productGrid");


// ===================================
// 36. 기본 상품 데이터
// ===================================

// 디자인 확인용 샘플 데이터
// 추후 카페24 상품진열 모듈 연결 시 교체 예정

const defaultProducts = [
  {
    name: "데일리 셔츠",
    price: "39,000원",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600",
  },
  {
    name: "베이직 니트",
    price: "45,000원",
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600",
  },
  {
    name: "캐주얼 가방",
    price: "59,000원",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600",
  },
  {
    name: "시즌 스커트",
    price: "42,000원",
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600",
  },
];


// ===================================
// 37. 상품 영역 제목 및 설명 변경
// ===================================

productSectionTitle.addEventListener("input", () => {
  previewProductTitle.textContent = productSectionTitle.value;
});

productSectionDesc.addEventListener("input", () => {
  previewProductDesc.textContent = productSectionDesc.value;
});


// ===================================
// 38. 상품 목록 미리보기
// ===================================

function renderProducts() {
  productGrid.innerHTML = "";

  defaultProducts.forEach((product) => {
    const card = document.createElement("article");

    card.className = "product-card";

    const image = document.createElement("img");

    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.removeAttribute("src");
      image.alt = "이미지를 불러올 수 없습니다.";
    };

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = product.price;

    card.append(image, name, price);

    productGrid.appendChild(card);
  });
}


// ===================================
// 39. 상품명 글자 크기 변경
// ===================================

productNameFontSize.addEventListener("input", () => {
  const size = productNameFontSize.value;

  productGrid.style.setProperty(
    "--product-name-size",
    `${size}px`
  );

  productNameFontSizeValue.textContent = `${size}px`;
});


// ===================================
// 40. 상품명 글자 색상 변경
// ===================================

productNameColor.addEventListener("input", () => {
  productGrid.style.setProperty(
    "--product-name-color",
    productNameColor.value
  );
});


// ===================================
// 41. 상품 가격 글자 크기 변경
// ===================================

productPriceFontSize.addEventListener("input", () => {
  const size = productPriceFontSize.value;

  productGrid.style.setProperty(
    "--product-price-size",
    `${size}px`
  );

  productPriceFontSizeValue.textContent = `${size}px`;
});


// ===================================
// 42. 상품 가격 글자 색상 변경
// ===================================

productPriceColor.addEventListener("input", () => {
  productGrid.style.setProperty(
    "--product-price-color",
    productPriceColor.value
  );
});


// ===================================
// 43. 상품 영역 초기화
// ===================================

function resetProductSection() {
  productSectionTitle.value = "BEST PRODUCT";
  productSectionDesc.value = "이번 시즌 인기 상품을 만나보세요.";

  previewProductTitle.textContent = productSectionTitle.value;
  previewProductDesc.textContent = productSectionDesc.value;

  productNameFontSize.value = 14;
  productNameFontSizeValue.textContent = "14px";
  productNameColor.value = "#222222";

  productPriceFontSize.value = 14;
  productPriceFontSizeValue.textContent = "14px";
  productPriceColor.value = "#222222";

  productGrid.style.removeProperty("--product-name-size");
  productGrid.style.removeProperty("--product-name-color");
  productGrid.style.removeProperty("--product-price-size");
  productGrid.style.removeProperty("--product-price-color");
}


// ===================================
// 44. 상품 영역 최초 출력
// ===================================

renderProducts();


// ===================================
// 45. 푸터 영역 편집
// ===================================

const footerCompanyInput = document.getElementById("footerCompanyInput");
const footerInfoInput = document.getElementById("footerInfoInput");
const footerContactInput = document.getElementById("footerContactInput");
const footerCopyrightInput = document.getElementById("footerCopyrightInput");

const previewFooterCompany = document.getElementById("previewFooterCompany");
const previewFooterInfo = document.getElementById("previewFooterInfo");
const previewFooterContact = document.getElementById("previewFooterContact");
const previewFooterCopyright = document.getElementById("previewFooterCopyright");


// ===================================
// 46. 푸터 회사명 변경
// ===================================

footerCompanyInput.addEventListener("input", () => {
  previewFooterCompany.textContent = footerCompanyInput.value;
});


// ===================================
// 47. 푸터 사업자 정보 변경
// ===================================

footerInfoInput.addEventListener("input", () => {
  previewFooterInfo.textContent = footerInfoInput.value;
});


// ===================================
// 48. 푸터 고객센터 연락처 변경
// ===================================

footerContactInput.addEventListener("input", () => {
  previewFooterContact.textContent = footerContactInput.value;
});


// ===================================
// 49. 푸터 저작권 문구 변경
// ===================================

footerCopyrightInput.addEventListener("input", () => {
  previewFooterCopyright.textContent = footerCopyrightInput.value;
});


// ===================================
// 50. 푸터 초기화
// ===================================

function resetFooter() {
  footerCompanyInput.value = "MOA COMPANY";

  footerInfoInput.value =
    "대표자 홍길동 | 사업자등록번호 123-45-67890\n주소 서울특별시 강남구 테헤란로 00";

  footerContactInput.value = "02-1234-5678";

  footerCopyrightInput.value =
    "Copyright © MOA COMPANY. All rights reserved.";

  previewFooterCompany.textContent = footerCompanyInput.value;
  previewFooterInfo.textContent = footerInfoInput.value;
  previewFooterContact.textContent = footerContactInput.value;
  previewFooterCopyright.textContent = footerCopyrightInput.value;
}


// ===================================
// 51. 상품 및 푸터 초기화
// ===================================

function resetProductAndFooter() {
  resetProductSection();
  resetFooter();
}


// ===================================
// 52. 전체 초기화
// ===================================

resetButton.addEventListener("click", () => {
  const confirmed = confirm("모든 편집 내용을 초기화하시겠습니까?");

  if (!confirmed) return;

  // 제목 및 설명 초기화
  titleInput.value = defaultData.title;
  descInput.value = defaultData.desc;

  previewTitle.textContent = defaultData.title;
  previewDesc.textContent = defaultData.desc;

  // 배너 이미지 초기화
  if (uploadedImageUrl) {
    URL.revokeObjectURL(uploadedImageUrl);
    uploadedImageUrl = null;
  }

  bannerImage.src = defaultData.image;
  imageInput.value = "";

  // 버튼 링크 초기화
  previewShopButton.setAttribute("href", defaultData.buttonLink);
  previewShopButton.setAttribute("target", "_self");
  previewShopButton.removeAttribute("rel");

  buttonTextInput.value = "SHOP NOW";
  buttonLinkInput.value = "";
  buttonLinkTarget.value = "_self";

  // 추가 요소 및 복제 요소 삭제
  document
    .querySelectorAll(
      ".custom-text-element, .custom-button-element, [data-duplicated='true']"
    )
    .forEach((element) => {
      element.remove();
    });

  // 기본 요소 스타일 초기화
  defaultStyles.forEach((style, element) => {
    if (style === null) {
      element.removeAttribute("style");
    } else {
      element.setAttribute("style", style);
    }
  });

  // 헤더 초기화
  resetHeader();

  // 상품 및 푸터 초기화
  resetProductAndFooter();

  // 선택 해제
  selectElement(null);

  // PC 화면 복원
  shopPreview.classList.remove("mobile");

  pcButton.classList.add("active");
  mobileButton.classList.remove("active");

  // 이미지 파일 입력 초기화
  imageInput.value = "";
});

// ===================================
// 아코디언 편집 패널
// ===================================

const editorSections = [
  ...document.querySelectorAll("[data-editor-section]")
];

// 섹션 열기 및 닫기
function openEditorSection(sectionKey) {
  editorSections.forEach((section) => {
    const isOpen =
      section.dataset.editorSection === sectionKey;

    section.classList.toggle("is-open", isOpen);

    const trigger = section.querySelector(".accordion-trigger");
    const content = section.querySelector(".accordion-content");
    const icon = section.querySelector(".accordion-icon");

    trigger.setAttribute("aria-expanded", String(isOpen));
    content.hidden = !isOpen;
    icon.textContent = isOpen ? "−" : "+";
  });

  if (!sectionKey) return;

  const activeSection = editorSections.find(
    (section) => section.dataset.editorSection === sectionKey
  );

  if (activeSection) {
    activeSection.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }
}

// 섹션 제목 클릭
editorSections.forEach((section) => {
  const trigger = section.querySelector(".accordion-trigger");

  trigger.addEventListener("click", () => {
    const isOpen = section.classList.contains("is-open");

    openEditorSection(
      isOpen ? null : section.dataset.editorSection
    );
  });
});

// 미리보기 영역 클릭 시 해당 편집 메뉴 열기
shopPreview.addEventListener("click", (event) => {
  const target = event.target;

  if (target.closest("#shopHeader")) {
    openEditorSection("header");
    return;
  }

  if (target.closest("#productSection")) {
    openEditorSection("products");
    return;
  }

  if (target.closest("#shopFooter")) {
    openEditorSection("footer");
    return;
  }

  if (target.closest(".main-banner")) {
    openEditorSection("content");
  }
});


// ===================================
// 53. 초기 편집 상태 설정
// ===================================

selectElement(null);

