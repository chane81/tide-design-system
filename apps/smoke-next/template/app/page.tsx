// 서버 컴포넌트에서 래퍼 없이 바로 import한다.
// Component 내부 class는 주석에도 쓰지 않는다(Tailwind가 스캔한다). 그래야 출력 CSS로 패키지 @source를 확인할 수 있다.
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  cn,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Field,
  formatNumber,
  IconButton,
  Input,
  Link as TideLink,
  Menu,
  MenuContent,
  MenuItem,
  MenuSection,
  MenuTrigger,
  NumberFormatInput,
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  SelectSection,
  Combobox,
  ComboboxItem,
  ComboboxSection,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Tag,
  TagGroup,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  VisuallyHidden,
} from "@tide-design/components";
import { PlusIcon } from "@tide-design/icons";
import Link from "next/link";

import { brandColor } from "./colors";
import { AppToasts } from "./toasts";

export default function Page() {
  return (
    <main>
      <h1 className={cn("p-4", "bg-primary-solid")}>Tide smoke</h1>
      <VisuallyHidden>스크린리더 전용 텍스트</VisuallyHidden>
      <h2 className="text-heading-lg">제목</h2>
      <small className="text-caption">보조 설명</small>
      {/* radius·Elevation·포커스 표시 Utility class를 앱 코드에서 직접 쓴다. */}
      <section className="rounded-lg border border-raised bg-raised shadow-md">
        <button type="button" className="rounded-md focus-visible:focus-ring">
          저장
        </button>
        <input aria-label="이름" className="border border-default focus:focus-field" />
      </section>
      {/* motion·쌓임 단계 Utility class를 앱 코드에서 직접 쓴다. */}
      <header className="sticky top-0 z-sticky transition-colors">
        <p className="transition-opacity duration-normal ease-out">헤더</p>
      </header>
      {/* Spinner는 서버 컴포넌트다. */}
      <Spinner size="sm" aria-label="불러오는 중" />
      {/* 앱 브랜드 색(앱 Role)을 data-color로 고르고 accent Utility class로 칠한다. */}
      <p data-color={brandColor} className="bg-accent-solid text-accent-on-solid">
        브랜드
      </p>
      {/* Button은 client Component다. 서버 컴포넌트에서 Next Link를 render로 넘긴다. */}
      <Button variant="outline" size="sm">
        저장
      </Button>
      <Button render={<Link href="/settings" />}>설정</Button>
      {/* 앱 Role을 Button color로 쓴다(RoleRegistry augmentation은 colors.ts). */}
      <Button color="brand">브랜드 버튼</Button>
      {/* IconButton은 client Component다. 서버 컴포넌트에서 아이콘과 Next Link render를 넘긴다. */}
      <IconButton aria-label="추가" size="xs">
        <PlusIcon />
      </IconButton>
      <IconButton aria-label="설정" variant="ghost" render={<Link href="/settings" />}>
        <PlusIcon />
      </IconButton>
      {/* Link는 서버 컴포넌트다. Next Link를 render로 넘긴다. */}
      <p>
        <TideLink render={<Link href="/docs" />} color="brand">
          문서
        </TideLink>
      </p>
      {/* Field는 서버 컴포넌트로 context provider를 렌더하고, Input·Textarea(client)가 값을 읽는다. */}
      <form>
        <Field label="이메일" description="회사 메일" error="형식이 아닙니다." required>
          <Input name="email" type="email" size="sm" placeholder="tide@example.com" />
        </Field>
        {/* NumberFormatInput은 Field context를 읽는 client Component다. 숫자 모드와 패턴 모드를 함께 쓴다. */}
        <Field label="금액">
          <NumberFormatInput name="amount" groupStyle={3} defaultValue={1234567} suffix="원" />
        </Field>
        <Field label="휴대폰">
          <NumberFormatInput name="phone" mask={["###-###-####", "###-####-####"]} />
        </Field>
        <Field label="메모">
          <Textarea name="memo" />
        </Field>
        {/* 묶음은 Field group 안에 둔다. CheckboxGroup·RadioGroup·Checkbox·Radio는 client Component다. */}
        <Field label="배송" description="하나를 고릅니다." error="배송을 고르세요." group required>
          <RadioGroup name="shipping" defaultValue="fast">
            <Radio value="normal">일반</Radio>
            <Radio value="fast">빠른</Radio>
          </RadioGroup>
        </Field>
        <Field label="알림" group>
          <CheckboxGroup>
            <Checkbox name="notify" value="email" defaultChecked>
              이메일
            </Checkbox>
            <Checkbox name="notify" value="sms" indeterminate>
              문자
            </Checkbox>
          </CheckboxGroup>
        </Field>
        {/* Select는 Field context를 읽는 client Component다. 옵션 요소는 client 참조(lazy)로 가서 prerender 때 모인다(ADR 0019). */}
        <Field label="과일" description="하나를 고릅니다." error="과일을 고르세요." required>
          <Select name="fruit" defaultValue="banana" size="sm">
            <SelectItem value="apple">사과</SelectItem>
            <SelectSection heading="노란 과일">
              <SelectItem value="banana">바나나</SelectItem>
              <SelectItem value="lemon" disabled>
                레몬
              </SelectItem>
            </SelectSection>
          </Select>
        </Field>
        {/* Combobox도 Field context를 읽는 client Component다. 고른 옵션의 value는 숨은 input으로 제출된다. */}
        <Field
          label="국가"
          description="이름 일부를 쳐서 찾습니다."
          error="국가를 고르세요."
          required
        >
          <Combobox name="country" defaultValue="jp" size="lg" placeholder="국가 이름">
            <ComboboxItem value="kr">대한민국</ComboboxItem>
            <ComboboxSection heading="이웃 나라">
              <ComboboxItem value="jp">일본</ComboboxItem>
              <ComboboxItem value="cn" disabled>
                중국
              </ComboboxItem>
            </ComboboxSection>
          </Combobox>
        </Field>
        {/* DatePicker는 React Aria 날짜 hook을 쓰는 client Component다. 칸은 format 순서로 그리고 값은 ISO로 제출된다. */}
        <Field label="출발일" description="연·월·일을 치거나 달력에서 고릅니다.">
          <DatePicker name="departure" defaultValue="2026-12-04" format="dd.MM.yyyy" />
        </Field>
        {/* Switch는 Field context를 읽는 client Component다. 서버 컴포넌트에서 children label로 쓴다. */}
        <Switch name="news" defaultChecked>
          소식 받기
        </Switch>
      </form>
      {/* Badge·Card·Separator는 서버 컴포넌트다. */}
      <Card render={<article aria-label="배포" />}>
        <p>
          배포 상태 <Badge color="success">완료</Badge> <Badge color="cyan">디자인</Badge>
        </p>
        <Separator />
        <p>
          알림 서버{" "}
          <Badge color="brand" variant="solid" size="sm">
            브랜드
          </Badge>
        </p>
        <Separator orientation="vertical" decorative />
      </Card>
      {/* Alert는 서버 컴포넌트다. onClose가 없으면 닫기 버튼이 없다. */}
      <Alert color="warning" title="점검 예정">
        11월 15일 새벽 2시에 점검합니다.
      </Alert>
      <Alert color="brand" role="status" title="새 요금제" />
      {/* Avatar는 서버 컴포넌트다. 로드 실패 fallback도 JS 없이 처리한다. */}
      <p>
        <Avatar alt="홍길동" src="/avatar.png" size="lg" color="cyan" />
        <Avatar alt="" />
      </p>
      {/* Skeleton·Progress는 서버 컴포넌트다. */}
      <div aria-busy="true">
        <Skeleton variant="circle" size="sm" />
        <Skeleton />
      </div>
      <Progress value={30} max={60} color="success" aria-label="업로드" />
      {/* Table은 서버 컴포넌트다. */}
      <Table aria-label="요금제">
        <TableHead>
          <TableRow>
            <TableHeaderCell>요금제</TableHeaderCell>
            <TableHeaderCell>월 요금</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableHeaderCell scope="row">기본</TableHeaderCell>
            {/* formatNumber는 "use client"가 없는 함수라 서버 컴포넌트에서 부른다. */}
            <TableCell>{formatNumber(10000, { groupStyle: 3, suffix: "원" })}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      {/* Breadcrumb·Pagination은 서버 컴포넌트다. 링크는 render로 Next Link를 받는다. */}
      <Breadcrumb>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>홈</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbCurrent>설정</BreadcrumbCurrent>
        </BreadcrumbItem>
      </Breadcrumb>
      <Pagination>
        <PaginationItem>
          <PaginationPrevious disabled />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink render={<Link href="/?page=1" />} current>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext render={<Link href="/?page=2" />} />
        </PaginationItem>
      </Pagination>
      {/* Popover는 client Component다. 서버 컴포넌트에서 함수 없이 요소만 넘기고, 내용은 열 때 portal된다. */}
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>공유 범위</PopoverTrigger>
        <PopoverContent placement="bottom start">링크가 있는 사람은 볼 수 있습니다.</PopoverContent>
      </Popover>
      {/* Dialog·AlertDialog는 client Component다. 서버 컴포넌트에서 함수 없이 요소만 넘긴다. */}
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>이름 바꾸기</DialogTrigger>
        <DialogContent size="sm">
          <DialogTitle>이름 바꾸기</DialogTitle>
          <DialogDescription>새 이름은 모든 멤버에게 보입니다.</DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" color="neutral" />}>취소</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog>
        <DialogTrigger render={<Button color="danger" variant="outline" />}>
          프로젝트 삭제
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>프로젝트를 삭제할까요?</DialogTitle>
          <DialogFooter>
            <DialogClose render={<Button color="danger" />}>삭제</DialogClose>
          </DialogFooter>
        </DialogContent>
      </AlertDialog>
      {/* Tabs는 client Component다. 서버 컴포넌트가 만든 탭(lazy 참조)이 prerender 때 모인다. */}
      {/* Accordion은 client Component다. 접힌 패널은 숨긴 채 prerender된다. */}
      <Accordion defaultValue={["shipping"]}>
        <AccordionItem value="shipping">
          <AccordionTrigger>배송 안내</AccordionTrigger>
          <AccordionPanel>배송 패널</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="refund">
          <AccordionTrigger>환불 안내</AccordionTrigger>
          <AccordionPanel>환불 패널</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="archive" disabled>
          <AccordionTrigger>보관 안내</AccordionTrigger>
          <AccordionPanel>보관 패널</AccordionPanel>
        </AccordionItem>
      </Accordion>
      {/* TagGroup은 client Component다. 서버 컴포넌트는 함수(onRemove)를 넘길 수 없어 지우기 버튼이 없다. */}
      {/* Toast는 client 전용이라 큐와 영역은 toasts.tsx에 두고 여기서는 그 Component만 그린다. */}
      <AppToasts />
      <TagGroup aria-label="입력한 키워드">
        <Tag value="react">리액트</Tag>
        <Tag value="design" color="blue">
          디자인
        </Tag>
        <Tag value="archive" disabled>
          보관
        </Tag>
      </TagGroup>
      <Tabs defaultValue="activity">
        <TabList aria-label="프로젝트 보기">
          <Tab value="overview">개요</Tab>
          <Tab value="activity">활동 기록</Tab>
          <Tab value="archive" disabled>
            보관함
          </Tab>
        </TabList>
        <TabPanel value="overview">개요 패널</TabPanel>
        <TabPanel value="activity">활동 패널</TabPanel>
        <TabPanel value="archive">보관 패널</TabPanel>
      </Tabs>
      {/* Tooltip은 client Component다. 서버 컴포넌트에서 IconButton 요소를 render로 넘긴다. */}
      <Tooltip>
        <TooltipTrigger
          render={
            <IconButton aria-label="새 항목" variant="ghost" color="neutral">
              <PlusIcon />
            </IconButton>
          }
        />
        <TooltipContent placement="bottom">새 항목을 만듭니다</TooltipContent>
      </Tooltip>
      {/* Menu는 client Component다. 항목 요소는 client 참조(lazy)로 가서 목록이 열릴 때 모인다(ADR 0019). */}
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>문서 동작</MenuTrigger>
        <MenuContent>
          <MenuItem>이름 바꾸기</MenuItem>
          <MenuSection heading="위험">
            <MenuItem disabled>삭제</MenuItem>
          </MenuSection>
        </MenuContent>
      </Menu>
      {/* 아이콘은 PlusIcon 하나만 쓴다(Alert 상태 아이콘은 Component가 쓴다). 다른 아이콘이 빌드 결과에 없는지 smoke가 확인한다. */}
      <PlusIcon aria-label="추가" />
    </main>
  );
}
