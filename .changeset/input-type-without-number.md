---
"@tide-design/components": minor
---

**깨지는 변경:** `Input`의 `type`에서 `"number"`를 뺐습니다. `<Input type="number">`는 타입 오류입니다. 숫자는 `NumberFormatInput`을 씁니다. `type`은 이제 이름 있는 네이티브 type(`text`, `email`, `date` 등)만 받고, 임의 문자열은 받지 않습니다.
