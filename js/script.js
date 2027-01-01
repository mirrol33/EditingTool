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

// 버튼
const pcButton = document.getElementById("pcButton");
const mobileButton = document.getElementById("mobileButton");
const resetButton = document.getElementById("resetButton");

// 요소 관리 버튼
const addTextButton = document.getElementById("addTextButton");
const addButtonElement = document.getElementById("addButtonElement");
const duplicateElementButton = document.getElementById(
  "duplicateElementButton",
);
const deleteElementButton = document.getElementById("deleteElementButton");

// 스타일 편집
const propertyEditor = document.getElementById("propertyEditor");

const fontSizeInput = document.getElementById("fontSizeInput");
const fontColorInput = document.getElementById("fontColorInput");
const fontWeightInput = document.getElementById("fontWeightInput");
const backgroundColorInput = document.getElementById("backgroundColorInput");
const backgroundOpacityInput = document.getElementById(
  "backgroundOpacityInput",
);

const fontSizeValue = document.getElementById("fontSizeValue");
const backgroundOpacityValue = document.getElementById(
  "backgroundOpacityValue",
);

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

// 기본 스타일 저장
const defaultStyles = new Map();

[previewTitle, previewDesc, previewShopButton].forEach((element) => {
  defaultStyles.set(element, element.getAttribute("style"));
});

// 현재 선택된 요소
let currentSelected = null;

// 업로드 이미지 URL
let uploadedImageUrl = null;

// ===================================
// 3. RGB 색상 변환
// ===================================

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

// 텍스트 앞뒤 공백만 제거하고 내부 띄어쓰기는 유지
function cleanText(element) {
  return element.textContent.trim();
}

// ===================================
// 4. 스타일 편집 가능 여부
// ===================================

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

// ===================================
// 5. 요소 선택
// ===================================

function selectElement(element) {
  // 기존 선택 해제
  document.querySelectorAll(".editable-element.selected").forEach((item) => {
    item.classList.remove("selected");
  });

  currentSelected = element;

  if (!element) {
    selectedElement.textContent = "선택되지 않음";

    titleInput.value = "";
    descInput.value = "";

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

  selectedElement.textContent = typeNames[element.dataset.type] || "기타 요소";

  // 선택한 제목 요소의 텍스트 표시
  if (element.dataset.type === "title") {
    titleInput.value = cleanText(element);
  }

  // 선택한 설명 요소의 텍스트 표시
  if (element.dataset.type === "description") {
    descInput.value = cleanText(element);
  }

  // 버튼 편집 영역
  const isButton =
    element.dataset.type === "shopButton" ||
    element.dataset.type === "customButton";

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

  // 입력창 선택 표시
  titleInput.classList.toggle("editing", element.dataset.type === "title");

  descInput.classList.toggle("editing", element.dataset.type === "description");

  // 스타일 편집 연결
  loadStyleControls(element);
}

// ===================================
// 6. 스타일 컨트롤 비활성화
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
// 7. 스타일 불러오기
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

  // 배경색 및 투명도
  backgroundColorInput.value = rgbToHex(style.backgroundColor);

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
// 8. 스타일 적용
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

  currentSelected.style.backgroundColor = `rgba(
      ${parseInt(backgroundColor.slice(1, 3), 16)},
      ${parseInt(backgroundColor.slice(3, 5), 16)},
      ${parseInt(backgroundColor.slice(5, 7), 16)},
      ${opacity}
    )`;

  fontSizeValue.textContent = `${fontSize}px`;
  backgroundOpacityValue.textContent = `${backgroundOpacityInput.value}%`;
}

// ===================================
// 9. 스타일 입력 이벤트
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
// 10. 스타일 초기화
// ===================================

styleResetButton.addEventListener("click", () => {
  if (!isStyleEditable(currentSelected)) {
    return;
  }

  const defaultStyle = defaultStyles.get(currentSelected);

  if (defaultStyle === undefined) {
    currentSelected.removeAttribute("style");
  } else if (defaultStyle === null) {
    currentSelected.removeAttribute("style");
  } else {
    currentSelected.setAttribute("style", defaultStyle);
  }

  loadStyleControls(currentSelected);
});

// ===================================
// 11. 메인 제목 편집
// ===================================

titleInput.addEventListener("click", () => {
  // 제목 요소가 선택되어 있지 않으면 원본 선택
  if (!currentSelected || currentSelected.dataset.type !== "title") {
    selectElement(previewTitle);
  }
});

titleInput.addEventListener("input", () => {
  // 선택된 제목 요소에 입력 내용 적용
  if (currentSelected && currentSelected.dataset.type === "title") {
    currentSelected.textContent = titleInput.value;
  }
});

// ===================================
// 12. 메인 설명 편집
// ===================================

descInput.addEventListener("click", () => {
  // 설명 요소가 선택되어 있지 않으면 원본 선택
  if (!currentSelected || currentSelected.dataset.type !== "description") {
    selectElement(previewDesc);
  }
});

descInput.addEventListener("input", () => {
  // 선택된 설명 요소에 입력 내용 적용
  if (currentSelected && currentSelected.dataset.type === "description") {
    currentSelected.textContent = descInput.value;
  }
});

// ===================================
// 13. 배너 이미지 업로드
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
// 14. PC 미리보기
// ===================================

pcButton.addEventListener("click", () => {
  shopPreview.classList.remove("mobile");

  pcButton.classList.add("active");
  mobileButton.classList.remove("active");
});

// ===================================
// 15. 모바일 미리보기
// ===================================

mobileButton.addEventListener("click", () => {
  shopPreview.classList.add("mobile");

  mobileButton.classList.add("active");
  pcButton.classList.remove("active");
});

// ===================================
// 16. 요소 추가
// ===================================

function addNewElement(type) {
  // 선택된 요소가 없으면 추가 불가
  if (!currentSelected) {
    alert("먼저 미리보기에서 기준이 될 요소를 선택해 주세요.");
    return;
  }

  const element = document.createElement(type === "text" ? "p" : "button");

  element.id = `custom-${Date.now()}`;

  element.classList.add(
    "editable-element",
    type === "text" ? "custom-text-element" : "custom-button-element",
  );

  element.dataset.type = type === "text" ? "customText" : "customButton";

  if (type === "text") {
    element.textContent = "새로운 텍스트";
  } else {
    element.textContent = "버튼";
    element.type = "button";
  }

  // 모든 새 요소는 기존 텍스트 영역에 왼쪽 정렬로 추가
  const bannerText = document.querySelector(".banner-text");

  bannerText.appendChild(element);

  // 새 요소 선택
  selectElement(element);
}

// ===================================
// 17. 텍스트 추가
// ===================================

addTextButton.addEventListener("click", () => {
  addNewElement("text");
});

// ===================================
// 18. 버튼 추가
// ===================================

addButtonElement.addEventListener("click", () => {
  addNewElement("button");
});

// ===================================
// 19. 요소 복제
// ===================================

duplicateElementButton.addEventListener("click", () => {
  if (!currentSelected) {
    alert("복제할 요소를 먼저 선택해 주세요.");
    return;
  }

  const clone = currentSelected.cloneNode(true);

  clone.id = `custom-${Date.now()}`;

  clone.classList.remove("selected");

  // 기본 요소도 복제 가능
  currentSelected.after(clone);

  // 복제된 요소 선택
  selectElement(clone);
});

// ===================================
// 20. 요소 삭제
// ===================================

deleteElementButton.addEventListener("click", () => {
  if (!currentSelected) {
    alert("삭제할 요소를 먼저 선택해 주세요.");
    return;
  }

  // 기본 요소는 삭제 불가
  const protectedElements = [
    previewTitle,
    previewDesc,
    bannerImage,
    previewShopButton,
  ];

  if (protectedElements.includes(currentSelected)) {
    alert("기본 쇼핑몰 요소는 삭제할 수 없습니다.");
    return;
  }

  currentSelected.remove();

  selectElement(null);
});

// ===================================
// 21. 미리보기 요소 선택
// ===================================

shopPreview.addEventListener("click", (event) => {
  const element = event.target.closest(".editable-element");

  if (!element || !shopPreview.contains(element)) {
    return;
  }

  // 편집 중에는 SHOP NOW 링크 이동 방지
  if (element.dataset.type === "shopButton") {
    event.preventDefault();
  }

  selectElement(element);

  // 이미지 클릭 시 파일 선택창 열기
  if (element.dataset.type === "image") {
    imageInput.click();
  }
});

// ===================================
// 22. 키보드로 요소 선택
// ===================================

shopPreview.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const element = event.target.closest(".editable-element");

  if (!element) return;

  event.preventDefault();

  selectElement(element);

  if (element.dataset.type === "image") {
    imageInput.click();
  }
});

// ===================================
// 23. 버튼 링크 편집
// ===================================

// 버튼 링크 적용 함수
function applyButtonLink() {
  if (!currentSelected) return;

  const type = currentSelected.dataset.type;

  if (type !== "shopButton" && type !== "customButton") {
    return;
  }

  const link = buttonLinkInput.value.trim();
  const target = buttonLinkTarget.value;

  // URL 입력값이 없으면 기본 링크 적용
  if (!link) {
    if (currentSelected.tagName === "A") {
      currentSelected.setAttribute("href", "#");
      currentSelected.removeAttribute("target");
      currentSelected.removeAttribute("rel");
    } else {
      currentSelected.dataset.link = "";
      currentSelected.dataset.linkTarget = target;
    }

    return;
  }

  // URL 유효성 검사
  try {
    const url = new URL(link);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      alert("http 또는 https 주소만 입력할 수 있습니다.");
      return;
    }

    if (currentSelected.tagName === "A") {
      currentSelected.setAttribute("href", url.href);
      currentSelected.setAttribute("target", target);

      if (target === "_blank") {
        currentSelected.setAttribute("rel", "noopener noreferrer");
      } else {
        currentSelected.removeAttribute("rel");
      }
    } else {
      // 일반 버튼은 링크 정보를 데이터 속성에 저장
      currentSelected.dataset.link = url.href;
      currentSelected.dataset.linkTarget = target;
    }
  } catch {
    // URL 입력 중 완성되지 않은 주소는 적용하지 않음
  }
}

// 링크 주소 변경
buttonLinkInput.addEventListener("change", applyButtonLink);

// 링크 열기 방식 변경
buttonLinkTarget.addEventListener("change", applyButtonLink);

// ===================================
// 24. 전체 초기화
// ===================================

resetButton.addEventListener("click", () => {
  const confirmed = confirm("모든 편집 내용을 초기화하시겠습니까?");

  if (!confirmed) return;

  // 제목과 설명 복원
  titleInput.value = defaultData.title;
  descInput.value = defaultData.desc;

  previewTitle.textContent = defaultData.title;
  previewDesc.textContent = defaultData.desc;

  // 배너 이미지 복원
  if (uploadedImageUrl) {
    URL.revokeObjectURL(uploadedImageUrl);
    uploadedImageUrl = null;
  }

  bannerImage.src = defaultData.image;
  imageInput.value = "";

  // 버튼 링크 복원
  previewShopButton.setAttribute("href", defaultData.buttonLink);
  previewShopButton.setAttribute("target", "_self");
  previewShopButton.removeAttribute("rel");

  buttonLinkInput.value = "";
  buttonLinkTarget.value = "_self";

  // 추가 요소 삭제
  document
    .querySelectorAll(".custom-text-element, .custom-button-element")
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

  // 상단 헤더 초기화
  resetHeader();

  // 상품 및 푸터 초기화
  resetProductAndFooter();

  // 선택 해제
  selectElement(null);

  // PC 화면 복원
  shopPreview.classList.remove("mobile");

  pcButton.classList.add("active");
  mobileButton.classList.remove("active");
});

// ===================================
// 버튼 텍스트 변경
// ===================================

buttonTextInput.addEventListener("input", () => {
  if (!currentSelected) return;

  const type = currentSelected.dataset.type;

  if (type !== "shopButton" && type !== "customButton") {
    return;
  }

  currentSelected.textContent = buttonTextInput.value;
});

// ===================================
// 25. 상단 헤더 편집 기능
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

// 기본 카테고리 데이터
const defaultCategories = [
  { name: "NEW", link: "#" },
  { name: "BEST", link: "#" },
  { name: "SHOP", link: "#" },
  { name: "ABOUT", link: "#" },
];

// 현재 카테고리 데이터
let categories = defaultCategories.map((category) => ({
  ...category,
}));

// 수정 중인 카테고리 번호
let editingCategoryIndex = null;

// 업로드한 로고 이미지 주소
let uploadedLogoUrl = null;

// ===================================
// 26. 로고 텍스트 변경
// ===================================

logoTextInput.addEventListener("input", () => {
  previewLogoText.textContent = logoTextInput.value;
});

// ===================================
// 27. 로고 이미지 업로드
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

  // 기존 이미지 주소 해제
  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
  }

  uploadedLogoUrl = URL.createObjectURL(file);

  previewLogoImage.src = uploadedLogoUrl;
  previewLogoImage.hidden = false;

  // 이미지가 있으면 텍스트 로고 숨김
  previewLogoText.hidden = true;
});

// ===================================
// 로고 이미지 삭제
// ===================================

removeLogoButton.addEventListener("click", () => {
  // 업로드한 이미지 주소 해제
  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
    uploadedLogoUrl = null;
  }

  // 파일 선택 초기화
  logoInput.value = "";

  // 미리보기 이미지 제거
  previewLogoImage.removeAttribute("src");
  previewLogoImage.hidden = true;

  // 텍스트 로고 다시 표시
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

  // 링크가 입력된 경우 URL 확인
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

  // 수정 모드
  if (editingCategoryIndex !== null) {
    categories[editingCategoryIndex] = newCategory;

    editingCategoryIndex = null;
    addCategoryButton.textContent = "+ 카테고리 추가";
  } else {
    // 새 카테고리 추가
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

  // 카테고리 수정
  if (action === "edit") {
    categoryNameInput.value = categories[index].name;
    categoryLinkInput.value = categories[index].link;

    editingCategoryIndex = index;

    addCategoryButton.textContent = "카테고리 수정";

    categoryNameInput.focus();
  }

  // 카테고리 삭제
  if (action === "delete") {
    categories.splice(index, 1);

    // 수정 중인 항목 삭제 시 수정 모드 해제
    if (editingCategoryIndex === index) {
      editingCategoryIndex = null;

      categoryNameInput.value = "";
      categoryLinkInput.value = "";

      addCategoryButton.textContent = "+ 카테고리 추가";
    } else if (editingCategoryIndex !== null && editingCategoryIndex > index) {
      editingCategoryIndex--;
    }

    renderCategoryMenu();
    renderCategoryList();
  }
});

// ===================================
// 33. 헤더 기본값 초기화
// ===================================

function resetHeader() {
  // 업로드 이미지 해제
  if (uploadedLogoUrl) {
    URL.revokeObjectURL(uploadedLogoUrl);
    uploadedLogoUrl = null;
  }

  // 로고 복원
  logoInput.value = "";

  previewLogoImage.removeAttribute("src");
  previewLogoImage.hidden = true;
  previewLogoImage.removeAttribute("style");

  previewLogoText.hidden = false;
  previewLogoText.textContent = "MOA.";

  logoTextInput.value = "MOA.";

  // 로고 크기 복원
  logoWidthInput.value = 120;
  logoWidthValue.textContent = "120px";

  // 카테고리 복원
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
// 34. 헤더 초기 화면 출력
// ===================================

renderCategoryMenu();
renderCategoryList();

// ===================================
// 35. 상품 진열 영역 편집
// ===================================

// 상품 편집 요소
const productSectionTitle = document.getElementById("productSectionTitle");

const productSectionDesc = document.getElementById("productSectionDesc");

const productNameInput = document.getElementById("productNameInput");

const productPriceInput = document.getElementById("productPriceInput");

const productImageInput = document.getElementById("productImageInput");

const addProductButton = document.getElementById("addProductButton");

const productEditorList = document.getElementById("productEditorList");

// 상품 미리보기 요소
const previewProductTitle = document.getElementById("previewProductTitle");

const previewProductDesc = document.getElementById("previewProductDesc");

const productGrid = document.getElementById("productGrid");

// 기본 상품 데이터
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

// 현재 상품 데이터
let products = defaultProducts.map((product) => ({
  ...product,
}));

// ===================================
// 36. 상품 영역 제목 변경
// ===================================

productSectionTitle.addEventListener("input", () => {
  previewProductTitle.textContent = productSectionTitle.value;
});

productSectionDesc.addEventListener("input", () => {
  previewProductDesc.textContent = productSectionDesc.value;
});

// ===================================
// 37. 상품 목록 미리보기
// ===================================

function renderProducts() {
  productGrid.innerHTML = "";

  products.forEach((product) => {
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
// 38. 상품 편집 목록
// ===================================

function renderProductList() {
  productEditorList.innerHTML = "";

  products.forEach((product, index) => {
    const item = document.createElement("div");

    item.className = "product-editor-item";

    const name = document.createElement("span");

    name.textContent = product.name;

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.dataset.index = index;

    item.append(name, deleteButton);

    productEditorList.appendChild(item);
  });
}

// ===================================
// 39. 상품 추가
// ===================================

addProductButton.addEventListener("click", () => {
  const name = productNameInput.value.trim();
  const price = productPriceInput.value.trim();
  const image = productImageInput.value.trim();

  if (!name) {
    alert("상품명을 입력해 주세요.");
    productNameInput.focus();
    return;
  }

  if (!price) {
    alert("상품 가격을 입력해 주세요.");
    productPriceInput.focus();
    return;
  }

  if (!image) {
    alert("상품 이미지 주소를 입력해 주세요.");
    productImageInput.focus();
    return;
  }

  // 이미지 URL 확인
  let validImageUrl;

  try {
    validImageUrl = new URL(image);

    if (
      validImageUrl.protocol !== "https:" &&
      validImageUrl.protocol !== "http:"
    ) {
      throw new Error("잘못된 주소");
    }
  } catch {
    alert("올바른 이미지 주소를 입력해 주세요.");
    productImageInput.focus();
    return;
  }

  // 상품 데이터 추가
  products.push({
    name,
    price,
    image: validImageUrl.href,
  });

  // 입력창 초기화
  productNameInput.value = "";
  productPriceInput.value = "";
  productImageInput.value = "";

  // 화면 갱신
  renderProducts();
  renderProductList();
});

// ===================================
// 40. 상품 삭제
// ===================================

productEditorList.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const index = Number(button.dataset.index);

  if (!Number.isInteger(index) || !products[index]) {
    return;
  }

  products.splice(index, 1);

  renderProducts();
  renderProductList();
});

// ===================================
// 41. 푸터 영역 편집
// ===================================

const footerCompanyInput = document.getElementById("footerCompanyInput");

const footerInfoInput = document.getElementById("footerInfoInput");

const footerContactInput = document.getElementById("footerContactInput");

const footerCopyrightInput = document.getElementById("footerCopyrightInput");

// 푸터 미리보기 요소
const previewFooterCompany = document.getElementById("previewFooterCompany");

const previewFooterInfo = document.getElementById("previewFooterInfo");

const previewFooterContact = document.getElementById("previewFooterContact");

const previewFooterCopyright = document.getElementById(
  "previewFooterCopyright",
);

// ===================================
// 42. 푸터 실시간 변경
// ===================================

footerCompanyInput.addEventListener("input", () => {
  previewFooterCompany.textContent = footerCompanyInput.value;
});

footerInfoInput.addEventListener("input", () => {
  previewFooterInfo.textContent = footerInfoInput.value;
});

footerContactInput.addEventListener("input", () => {
  previewFooterContact.textContent = footerContactInput.value;
});

footerCopyrightInput.addEventListener("input", () => {
  previewFooterCopyright.textContent = footerCopyrightInput.value;
});

// ===================================
// 43. 상품 및 푸터 초기화
// ===================================

function resetProductAndFooter() {
  // 상품 데이터 초기화
  products = defaultProducts.map((product) => ({
    ...product,
  }));

  // 상품 편집 입력값 초기화
  productSectionTitle.value = "BEST PRODUCT";

  productSectionDesc.value = "이번 시즌 인기 상품을 만나보세요.";

  productNameInput.value = "";
  productPriceInput.value = "";
  productImageInput.value = "";

  // 상품 미리보기 초기화
  previewProductTitle.textContent = productSectionTitle.value;

  previewProductDesc.textContent = productSectionDesc.value;

  renderProducts();
  renderProductList();

  // 푸터 초기화
  footerCompanyInput.value = "MOA COMPANY";

  footerInfoInput.value =
    "대표자 홍길동 | 사업자등록번호 123-45-67890\n주소 서울특별시 강남구 테헤란로 00";

  footerContactInput.value = "02-1234-5678";

  footerCopyrightInput.value = "Copyright © MOA COMPANY. All rights reserved.";

  previewFooterCompany.textContent = footerCompanyInput.value;

  previewFooterInfo.textContent = footerInfoInput.value;

  previewFooterContact.textContent = footerContactInput.value;

  previewFooterCopyright.textContent = footerCopyrightInput.value;
}

// ===================================
// 44. 상품 및 푸터 최초 출력
// ===================================

renderProducts();
renderProductList();
