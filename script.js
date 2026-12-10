const loginScreen = document.querySelector('#login-screen');
const loginForm = document.querySelector('#login-form');
const picker = document.querySelector('#project-picker');
const workspace = document.querySelector('#workspace');
const adminWorkspace = document.querySelector('#admin-workspace');
const adminViewRoot = document.querySelector('#admin-view-root');
const viewRoot = document.querySelector('#view-root');
const currentProjectName = document.querySelector('#current-project-name');
const crumbParent = document.querySelector('#crumb-parent');
const crumbCurrent = document.querySelector('#crumb-current');
const toast = document.querySelector('#toast');
const activeProjectGrid = document.querySelector('#active-project-grid');
const completedProjectGrid = document.querySelector('#completed-project-grid');
const projectModal = document.querySelector('#project-modal');
const createProjectForm = document.querySelector('#create-project-form');

const defaultProjects = [
  { id:'nexon', name:'NEXON Cloud ERP 전환', type:'S/4HANA', startDate:'2026-03', endDate:'2027-02', state:'IN PROGRESS', active:true, featured:true },
  { id:'amore', name:'AMORE DX 고도화', type:'SAP ERP', startDate:'2026-09', endDate:'2027-05', state:'PLANNING', active:true },
  { id:'hanwha', name:'HANWHA 운영 지원', type:'SAP 운영', startDate:'2025-01', endDate:'2025-12', state:'COMPLETED', active:false }
];
let projects = [...defaultProjects];
try { const saved = JSON.parse(localStorage.getItem('sap-project-hub-projects')); if (Array.isArray(saved)) projects = [...defaultProjects, ...saved]; } catch (_) { /* use the built-in demo projects */ }
let selectedProjectId = null;
const workspaceStateKey = 'sap-project-hub-workspace';
const authStateKey = 'sap-project-hub-auth';
const adminStateKey = 'sap-project-hub-admin-view';
let currentUser = null;
const wbsCatalogKey = 'sap-project-hub-wbs-catalog';
const wbsCatalogVersionKey = 'sap-project-hub-wbs-catalog-version';
const projectWbsKey = 'sap-project-hub-project-wbs';
const wbsTemplateRow = (code, level, name, team = '', owner = '', description = '') => ({ id:`sap-wbs-${code.replaceAll('.', '-')}`, code, level, name, module:team, team, owner, description });
const defaultWbsCatalog = [
  wbsTemplateRow('1',1,'DISCOVER (준비)'), wbsTemplateRow('1.1',2,'프로젝트 환경 준비'), wbsTemplateRow('1.1.1',3,'TFT 자리배치 및 가용회의실 확정','PMO','PMO','TFT 자리배치도'), wbsTemplateRow('1.1.2',3,'파일서버 준비 및 산출물 폴더 구성','PMO','PMO','TFT 주소록, 프로젝트 조직도'), wbsTemplateRow('1.1.3',3,'프린터·노트북·네트워크 등 프로젝트 제한환경 준비','PMO','PMO','파일서버'), wbsTemplateRow('1.1.4',3,'TFT 주소록(Contact List) 작성','PMO','PMO','프로젝트 환경'),
  wbsTemplateRow('1.2',2,'프로젝트 절차 및 계획 수립'), wbsTemplateRow('1.2.1',3,'프로젝트 일정수립·WBS 초안작성','PMO','PMO'), wbsTemplateRow('1.2.2',3,'프로젝트 일정수립·WBS 확정','PMO','PMO','프로젝트 상세일정-WBS'), wbsTemplateRow('1.3',2,'SAP 시스템 운영방안'), wbsTemplateRow('1.3.1',3,'교육용 사용자 User ID 셋팅','PMO','PMO','교육용 사용자 ID 리스트'), wbsTemplateRow('1.3.2',3,'Client 운영 전략 수립','PMO','PMO','Client 운영 전략, CTS List'), wbsTemplateRow('1.4',2,'프로젝트 설명회 & TFT SAP 기본교육'), wbsTemplateRow('1.4.1',3,'프로젝트 Orientation 자료작성','PMO','PMO','Day 1 - Project Orientation'), wbsTemplateRow('1.4.2',3,'교육교재 준비 및 교육장비 Set-Up','모듈','Consultant','모듈별 교육자료'), wbsTemplateRow('1.4.3',3,'프로젝트 TFT Orientation & 모듈별 SAP 기본 교육','모듈','Consultant'),
  wbsTemplateRow('2',1,'PREPARE (분석)'), wbsTemplateRow('2.1',2,'ISP 결과 Review'), wbsTemplateRow('2.1.1',3,'전사 혁신 방향성 검토 (ISP 결과 Review)','PMO','PMO'), wbsTemplateRow('2.2',2,'업무현황 및 과제 분석 인터뷰'), wbsTemplateRow('2.2.1',3,'As-Is 현황분석'), wbsTemplateRow('2.2.1.1',4,'인터뷰리스트 준비 및 일정 협의','모듈','Consultant','현업 인터뷰리스트'), wbsTemplateRow('2.2.1.2',4,'인터뷰리스트 배포 및 답변서 작성','모듈','PI,CON'), wbsTemplateRow('2.2.2',3,'국내법인 As-Is 상세 분석 (Process/Data/Analytics/IT)'), wbsTemplateRow('2.2.3',3,'해외법인 Localization 분석'), wbsTemplateRow('2.2.4',3,'Integration(연계) 항목 분석'), wbsTemplateRow('2.2.5',3,'업무현황 및 과제 분석 인터뷰 결과 공유'), wbsTemplateRow('2.3',2,'초기 시스템 접속 및 프로비저닝'), wbsTemplateRow('2.3.1',3,'SAP Cloud ALM 초기 시스템 접속','SAP','BC'), wbsTemplateRow('2.3.2',3,'SAP BTP 초기 시스템 접속','SAP','BC'), wbsTemplateRow('2.3.3',3,'SAP Cloud ERP Private 초기 시스템 접속 (000 Client)','SAP','BC'), wbsTemplateRow('2.3.4',3,'SAP Cloud ERP Private 개발시스템 Client Copy (100, 200)','SAP','BC'),
  wbsTemplateRow('3',1,'EXPLORE (설계)'), wbsTemplateRow('3.1',2,'비즈니스 조직 정의'), wbsTemplateRow('3.1.1',3,'SAP 조직구조 설명','모듈','Consultant','SAP 조직구조 설명자료'), wbsTemplateRow('3.1.2',3,'조직구조 요구사항 파악 및 정보 리뷰','모듈','PI,CON'), wbsTemplateRow('3.1.3',3,'SAP 시스템 To-Be 조직구조 확정','모듈','PI,CON','SAP 조직구조 확정안'), wbsTemplateRow('3.2',2,'Fit-to-Standard (To-Be 정의)'), wbsTemplateRow('3.2.1',3,'SAP Best Practices 설명 (Fit-to-Standard)','모듈','Consultant','솔루션 공유 일정'), wbsTemplateRow('3.2.2',3,'개선요구사항(GAP 포럼) 파악 및 정보 리뷰','모듈','PI,CON','부서간 협의 일정'), wbsTemplateRow('3.2.3',3,'To-Be 프로세스 선정 (Process List)','모듈','PI,CON','To-Be Process List'), wbsTemplateRow('3.2.4',3,'국내법인 To-Be 프로세스 1차 확정','모듈','PI,CON','To-Be Process Flow'), wbsTemplateRow('3.2.5',3,'해외법인 To-Be 프로세스 1차 확정','모듈','PI,CON','To-Be Process Flow'), wbsTemplateRow('3.3',2,'기준정보 표준안'), wbsTemplateRow('3.3.1',3,'SAP 기준정보 설명','모듈','Consultant','SAP 기준정보 설명자료'), wbsTemplateRow('3.3.2',3,'요구사항 및 정보 리뷰','모듈','PI,CON'), wbsTemplateRow('3.3.3',3,'기준정보 관리안 확정','모듈','PI,CON','SAP 기준정보 관리방안'), wbsTemplateRow('3.3.4',3,'Key Field 정의서 작성','모듈','Consultant'), wbsTemplateRow('3.3.5',3,'Key Field 정의서 확정','모듈','PI,CON','Key Field 정의서'), wbsTemplateRow('3.4',2,'해외법인 Localization 정의'), wbsTemplateRow('3.5',2,'Integration(연계) 정의'), wbsTemplateRow('3.6',2,'임원진 인터뷰 (To-Be 개선 방향성 공유)'), wbsTemplateRow('3.7',2,'To-Be 보고'),
  wbsTemplateRow('4',1,'REALIZE (구현)'), wbsTemplateRow('4.1',2,'개발장비 1차 IMG Configuration'), wbsTemplateRow('4.1.1',3,'SAP 개발시스템 1차 IMG Configuration (Baseline)','모듈','Consultant','Configuration List, CTS List'), wbsTemplateRow('4.1.2',3,'SAP 개발시스템 1차 IMG Configuration (Detail)','모듈','Consultant','Configuration Script'), wbsTemplateRow('4.2',2,'추가 개발항목 정의'), wbsTemplateRow('4.3',2,'Add-On 1차 개발'), wbsTemplateRow('4.3.1',3,'On-Line, Report 개발 및 수정','모듈','Consultant','Functional/Technical spec'), wbsTemplateRow('4.3.2',3,'인터페이스 개발 및 수정','모듈','Consultant','Functional/Technical spec'), wbsTemplateRow('4.4',2,'개발장비 2차 IMG Configuration'), wbsTemplateRow('4.5',2,'SAP IMG Configuration 정의서 작성'), wbsTemplateRow('4.6',2,'표준단위 비즈니스 프로세스 1차 Test'), wbsTemplateRow('4.7',2,'개발/연동 단위 프로세스 1차 Test'), wbsTemplateRow('4.8',2,'Add-On 2차 개발'), wbsTemplateRow('4.9',2,'기준정보 1차 정비'), wbsTemplateRow('4.10',2,'기준정보 1차 Upload'), wbsTemplateRow('4.11',2,'1차 통합 테스트 준비'), wbsTemplateRow('4.12',2,'1차 통합 테스트'), wbsTemplateRow('4.13',2,'표준/개발/연동 단위 프로세스 2차 Test'), wbsTemplateRow('4.14',2,'Add-On 3차 개발'), wbsTemplateRow('4.15',2,'기준정보 2차 정비'), wbsTemplateRow('4.16',2,'기준정보 2차 Upload'), wbsTemplateRow('4.17',2,'품질 System 구축 (PCE)'), wbsTemplateRow('4.18',2,'운영 System 구축 (PCE)'), wbsTemplateRow('4.19',2,'2차 통합테스트 준비'), wbsTemplateRow('4.20',2,'2차 통합테스트'), wbsTemplateRow('4.21',2,'최종점검 I/F 테스트'), wbsTemplateRow('4.22',2,'사용자 권한 정의 및 점검'), wbsTemplateRow('4.23',2,'사용자 UX(Menu) 설정 및 점검'), wbsTemplateRow('4.24',2,'사용자 매뉴얼 작성'),
  wbsTemplateRow('5',1,'DEPLOY (배포)'), wbsTemplateRow('5.1',2,'3차 기준정보 정비, Upload 및 표준원가검증'), wbsTemplateRow('5.2',2,'SAP 시스템 최종 점검 및 보완'), wbsTemplateRow('5.3',2,'Add-On 최종 개발 및 점검'), wbsTemplateRow('5.4',2,'사용자 권한정의·최종'), wbsTemplateRow('5.5',2,'사용자 UX(Menu) 정의·최종'), wbsTemplateRow('5.6',2,'사용자 매뉴얼 최종'), wbsTemplateRow('5.7',2,'사용자 교육'), wbsTemplateRow('5.8',2,'Cut Over 전략수립'), wbsTemplateRow('5.9',2,'Cut Over 상세계획 수립'), wbsTemplateRow('5.10',2,'기준정보 최종 준비'), wbsTemplateRow('5.11',2,'모듈별 안정화 체크리스트'), wbsTemplateRow('5.12',2,'Cut-Over Activity 실행'),
  wbsTemplateRow('6',1,'RUN (실행)'), wbsTemplateRow('6.1',2,'Go-Live (국내법인 ERP 운영개시)'), wbsTemplateRow('6.1.1',3,'차세대 ERP 시스템 개통','모듈','PI,CON','Open 공지'), wbsTemplateRow('6.2',2,'국내법인 운영 안정화 지원'), wbsTemplateRow('6.3',2,'재무 시산이관 (회계결산 정보 이관)'), wbsTemplateRow('6.4',2,'결산마감 지원'), wbsTemplateRow('6.5',2,'운영자 매뉴얼·최종'), wbsTemplateRow('6.6',2,'운영유지보수 인수인계'), wbsTemplateRow('6.7',2,'프로젝트 완료보고 및 검수(Sign-Off)'),
  wbsTemplateRow('7',1,'Global 확산 Pre Roll-In'), wbsTemplateRow('7.1',2,'Roll-In 계획 수립'), wbsTemplateRow('7.2',2,'해외법인 프로세스/시스템 Review'), wbsTemplateRow('7.3',2,'해외법인 적용 테스트'), wbsTemplateRow('7.4',2,'Data Migration (1st)'), wbsTemplateRow('7.5',2,'해외법인 담당 Power User 교육'),
  wbsTemplateRow('8',1,'Global 확산 Roll-In'), wbsTemplateRow('8.1',2,'Data Migration (2nd)'), wbsTemplateRow('8.2',2,'현지 사용자 교육'), wbsTemplateRow('8.3',2,'Cut-Over Activity 실행'),
  wbsTemplateRow('9',1,'Global 확산 Post Roll-In'), wbsTemplateRow('9.1',2,'Go-Live (해외법인 ERP 운영개시)'), wbsTemplateRow('9.1.1',3,'해외법인 ERP 시스템 개통','모듈','PU,CON','Open 공지'), wbsTemplateRow('9.2',2,'해외법인 운영 안정화 지원'), wbsTemplateRow('9.3',2,'재무 시산이관 (회계결산 정보 이관)'), wbsTemplateRow('9.4',2,'결산마감 지원')
];
let wbsCatalog = [...defaultWbsCatalog];
let projectWbs = {};
const legacyWbsIds = new Set(['wbs-fico-process','wbs-master-data','wbs-interface','wbs-auth']);
try { const saved = JSON.parse(localStorage.getItem(wbsCatalogKey)); if (Array.isArray(saved)) { if (localStorage.getItem(wbsCatalogVersionKey) === '1') wbsCatalog = saved; else { const custom = saved.filter(item => !legacyWbsIds.has(item.id) && !item.id?.startsWith('sap-wbs-')); wbsCatalog = [...defaultWbsCatalog, ...custom]; localStorage.setItem(wbsCatalogKey, JSON.stringify(wbsCatalog)); localStorage.setItem(wbsCatalogVersionKey, '1'); } } } catch (_) { /* use the built-in catalog */ }
try { const saved = JSON.parse(localStorage.getItem(projectWbsKey)); if (saved && typeof saved === 'object') projectWbs = saved; } catch (_) { /* use an empty project mapping */ }

const interviewCatalogKey = 'sap-project-hub-interview-catalog';
const interviewCatalogVersionKey = 'sap-project-hub-interview-catalog-version';
const projectInterviewsKey = 'sap-project-hub-project-interviews';
const interviewModulesKey = 'sap-project-hub-interview-modules';
const interviewModuleNamesKey = 'sap-project-hub-interview-module-names';
const defaultInterviewCatalog = [
  { id:'interview-fi-coa', module:'FI', level1:'기준정보', level2:'1.1 계정과목(CoA)', owner:'FI 컨설턴트', description:'회사의 거래 내역을 회계적 형태로 나타내기 위한 계정과목 Master를 관리하는 프로세스입니다.', questions:'현재 계정과목표 체계는?\n예시 계정코드 자릿수, 코드부여 규칙\n계정과목 관리 프로세스(생성·변경)는?\n계정과목 관리 주체 부서 및 담당자는 누구입니까?\n회계업무 처리를 위한 특이계정과목이 있나요?' },
  { id:'interview-fi-customer', module:'FI', level1:'기준정보', level2:'1.2 고객', owner:'FI 컨설턴트', description:'제품 및 기타자재, 용역 등을 판매하는 영업 매출 거래처 및 기타 미수 거래처를 기준정보로 등록하고 관리하는 프로세스입니다.', questions:'관리되고 있는 고객 마스터 종류 및 체계는?\n사업자고객, 회계고객, 기타고객 등\n고객 마스터 프로세스(생성·변경)를 설명해주세요.\n고객 마스터 관리 주체 부서 및 담당자는?\n1회용 고객 존재 여부 및 발생빈도는?' },
  { id:'interview-fi-vendor', module:'FI', level1:'기준정보', level2:'1.3 구매처', owner:'FI 컨설턴트', description:'원재료·상품 및 소모품 등을 구매하는 매입 거래처 및 기타 비용 발생 거래처를 기준정보으로 등록하고 관리하는 프로세스입니다.', questions:'관리되고 있는 구매처 마스터 종류 및 체계는?\n구매처 마스터 프로세스(생성·변경·삭제)\n구매처 마스터 관리 주체 부서 및 담당자\n1회용 구매처 존재 여부 및 발생빈도는?\n구매처 마스터 관리 특이사항 여부' },
  { id:'interview-fi-asset', module:'FI', level1:'기준정보', level2:'1.4 고정자산', owner:'FI 컨설턴트', description:'유형자산 및 무형자산 마스터에 대한 생성, 변경, 이동, 매각(폐기)에 따른 고정자산정보를 관리하는 프로세스입니다.', questions:'고정자산 분류 체계(토지, 건물, 구축물, 기계장치 등)\n고정자산 마스터 생성 주체 부서 및 담당자\n무형자산 종류 및 보유현황\n리스자산 존재 여부\n고정자산 실사 계획 여부' },
  { id:'interview-fi-bank', module:'FI', level1:'기준정보', level2:'1.5 은행 마스터', owner:'FI 컨설턴트', description:'국가별로 관리하는 은행과 각 법인에서 보유하고 있는 은행계좌를 관리하는 프로세스입니다.', questions:'은행계좌 관리 프로세스는 어떻게 되나요?\n정기/수시지급에 해당하는 계좌구분\n관리 주체, 계좌수, 수기등록 관리 여부' },
  { id:'interview-fi-exchange', module:'FI', level1:'기준정보', level2:'1.6 환율', owner:'FI 컨설턴트', description:'시스템 내 외화 처리를 위한 환율의 종류 및 등록 프로세스입니다.', questions:'관리 대상 환율의 종류\n현재 환율 관리 프로세스\n환율 적용 기준일과 담당 부서' },
  { id:'interview-fi-journal', module:'FI', level1:'일반회계', level2:'2.1 일반전표작성', owner:'FI 컨설턴트', description:'회계 전표 생성과 검증, 승인 및 전기를 수행하는 프로세스입니다.', questions:'전표 입력 경로와 결재 프로세스는?\n장부반영 시점과 무결재 회계전표 여부\n전표유형·증빙 관리 기준은?' },
  { id:'interview-co-costcenter', module:'CO', level1:'기준정보', level2:'1.1 원가센터', owner:'CO 컨설턴트', description:'조직별 비용 발생 단위를 관리하고 배부 기준을 설정하는 프로세스입니다.', questions:'원가센터 생성·변경 관리 주체는?\n배부 기준과 배부 주기는 어떻게 관리하나요?' },
  { id:'interview-mm-purchase', module:'MM', level1:'구매관리', level2:'1.1 구매요청 및 발주', owner:'MM 컨설턴트', description:'구매요청부터 발주, 입고·검수까지의 구매 업무를 관리하는 프로세스입니다.', questions:'구매요청 승인 단계는?\n발주 생성 및 변경 권한은?\n입고·검수 기준과 예외 처리는?' },
  { id:'interview-sd-order', module:'SD', level1:'영업관리', level2:'1.1 수주 및 출하', owner:'SD 컨설턴트', description:'견적, 수주, 출하, 매출 및 수금으로 이어지는 영업 프로세스입니다.', questions:'수주 승인 기준은?\n출하·매출 처리 시점은?\n반품과 가격조건은 어떻게 관리하나요?' },
];
const defaultInterviewModules = ['SD', 'MM', 'PP', 'FI', 'CO'];
let interviewCatalog = [...defaultInterviewCatalog];
let projectInterviews = {};
let interviewModules = [...defaultInterviewModules];
let interviewModuleNames = {};
const legacyInterviewIds = new Set(['interview-finance-close','interview-cost-control','interview-purchasing','interview-sales','interview-hr']);
try { const saved = JSON.parse(localStorage.getItem(interviewCatalogKey)); if (Array.isArray(saved)) { if (localStorage.getItem(interviewCatalogVersionKey) === '2') interviewCatalog = saved; else { const custom = saved.filter(item => !legacyInterviewIds.has(item.id)); interviewCatalog = [...defaultInterviewCatalog, ...custom]; localStorage.setItem(interviewCatalogKey, JSON.stringify(interviewCatalog)); localStorage.setItem(interviewCatalogVersionKey, '2'); } } } catch (_) { /* use the built-in catalog */ }
interviewCatalog = interviewCatalog.filter(item => item.module !== 'HCM');
try { const saved = JSON.parse(localStorage.getItem(projectInterviewsKey)); if (saved && typeof saved === 'object') projectInterviews = saved; } catch (_) { /* use an empty project mapping */ }
try { const saved = JSON.parse(localStorage.getItem(interviewModulesKey)); if (Array.isArray(saved)) interviewModules = [...new Set(saved.map(item => String(item).trim().toUpperCase()).filter(item => item && item !== 'HCM'))]; } catch (_) { /* use the built-in module list */ }
try { const saved = JSON.parse(localStorage.getItem(interviewModuleNamesKey)); if (saved && typeof saved === 'object' && !Array.isArray(saved)) interviewModuleNames = Object.fromEntries(Object.entries(saved).map(([module, name]) => [String(module).trim().toUpperCase(), String(name).trim()]).filter(([module, name]) => module && name)); } catch (_) { /* use the built-in module names */ }
interviewCatalog.map(item => item.module).filter(module => module !== 'HCM' && !interviewModules.includes(module)).forEach(module => interviewModules.push(module));
function inferredInterviewModule(item) { if (item.module) return item.module; if (String(item.owner || '').startsWith('FI')) return 'FI'; if (String(item.owner || '').startsWith('CO')) return 'CO'; if (String(item.owner || '').startsWith('MM')) return 'MM'; if (String(item.owner || '').startsWith('SD')) return 'SD'; if (String(item.owner || '').startsWith('HCM')) return 'HCM'; return '기타'; }
function normalizeInterviewItem(item) { return { ...item, module:inferredInterviewModule(item), level1:item.level1 || item.department || '', level2:item.level2 || item.title || '', questions:item.questions || item.note || '', interviewer:item.interviewer || item.owner || '', status:item.status || '예정' }; }
function cloneInterviewTemplate(item) { const template = normalizeInterviewItem(item); return { ...template, templateId:template.id, scheduledDate:'', note:template.note || '' }; }
function ensureProjectInterviews(projectId) { if (!Array.isArray(projectInterviews[projectId])) { projectInterviews[projectId] = interviewCatalog.map(cloneInterviewTemplate); return true; } projectInterviews[projectId] = projectInterviews[projectId].map(normalizeInterviewItem); return false; }
function currentProjectInterviews() { if (!selectedProjectId) return []; ensureProjectInterviews(selectedProjectId); return projectInterviews[selectedProjectId]; }
function saveInterviewData() { try { localStorage.setItem(interviewCatalogKey, JSON.stringify(interviewCatalog)); localStorage.setItem(interviewCatalogVersionKey, '2'); localStorage.setItem(projectInterviewsKey, JSON.stringify(projectInterviews)); localStorage.setItem(interviewModulesKey, JSON.stringify(interviewModules)); localStorage.setItem(interviewModuleNamesKey, JSON.stringify(interviewModuleNames)); } catch (_) { /* changes still work for this session */ } }

function compareWbsCode(left, right) { const leftParts = String(left || '').split('.'); const rightParts = String(right || '').split('.'); const count = Math.max(leftParts.length, rightParts.length); for (let index = 0; index < count; index += 1) { const a = leftParts[index]; const b = rightParts[index]; if (a === undefined) return -1; if (b === undefined) return 1; const aNumber = Number(a); const bNumber = Number(b); if (Number.isFinite(aNumber) && Number.isFinite(bNumber) && aNumber !== bNumber) return aNumber - bNumber; if (a !== b) return a.localeCompare(b, 'ko', { numeric:true }); } return 0; }
function normalizeWbsCode(value) { const code = String(value || '').trim(); if (!/^\d+(\.\d+)*$/.test(code)) return null; return code.split('.').map(part => String(Number(part))).join('.'); }
function sortWbsItems(items) { return items.sort((left, right) => compareWbsCode(left.code, right.code)); }
function saveWbsData() { sortWbsItems(wbsCatalog); Object.values(projectWbs).forEach(sortWbsItems); try { localStorage.setItem(wbsCatalogKey, JSON.stringify(wbsCatalog)); localStorage.setItem(wbsCatalogVersionKey, '1'); localStorage.setItem(projectWbsKey, JSON.stringify(projectWbs)); } catch (_) { /* creation still works for this session */ } }
function currentProjectWbs() { return selectedProjectId ? sortWbsItems(projectWbs[selectedProjectId] || []) : []; }
sortWbsItems(wbsCatalog);

const roleLabels = { admin:'관리자', pi:'PI', consultant:'컨설턴트' };
function savedWorkspace() { try { return JSON.parse(sessionStorage.getItem(workspaceStateKey)); } catch (_) { return null; } }
function signIn(user) {
  currentUser = user;
  try { sessionStorage.setItem(authStateKey, JSON.stringify(user)); } catch (_) { /* browser storage can be unavailable */ }
  document.querySelector('#user-name').textContent = user.userId;
  document.querySelector('#user-role').textContent = roleLabels[user.role] || user.role;
  document.querySelector('#open-admin').classList.toggle('is-hidden', user.role !== 'admin');
  document.querySelector('#return-to-admin').classList.toggle('is-hidden', user.role !== 'admin');
  loginScreen.classList.add('is-hidden'); picker.classList.add('is-hidden'); workspace.classList.add('is-hidden'); adminWorkspace.classList.add('is-hidden');
  if (user.role === 'admin') { adminWorkspace.classList.remove('is-hidden'); let adminView = 'projects'; try { const savedAdminView = sessionStorage.getItem(adminStateKey); if (['projects','wbs-master','interview-master'].includes(savedAdminView)) adminView = savedAdminView; } catch (_) { /* use the default admin page */ } renderAdmin(adminView); return; }
  const saved = savedWorkspace();
  const projectId = saved && projects.some(project => project.id === saved.projectId) ? saved.projectId : projects.find(project => project.active)?.id || projects[0]?.id;
  if (projectId) { workspace.classList.remove('is-hidden'); openProject(projectId, saved?.view || 'dashboard'); }
}
function signOut() {
  currentUser = null; selectedProjectId = null;
  try { sessionStorage.removeItem(authStateKey); sessionStorage.removeItem(workspaceStateKey); sessionStorage.removeItem(adminStateKey); } catch (_) { /* ignore unavailable browser storage */ }
  picker.classList.add('is-hidden'); workspace.classList.add('is-hidden'); adminWorkspace.classList.add('is-hidden'); loginForm.reset(); loginScreen.classList.remove('is-hidden');
}

function saveWorkspaceState() {
  if (!selectedProjectId) return;
  try { sessionStorage.setItem(workspaceStateKey, JSON.stringify({ projectId:selectedProjectId, view:currentView })); } catch (_) { /* browser storage can be unavailable */ }
}

function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' })[char]); }
function monthLabel(value) { return value ? value.replace('-', '.') : '일정 미정'; }
function projectCard(project, index) {
  const classes = ['project-card']; if (project.featured) classes.push('featured'); if (!project.active) classes.push('completed');
  const name = escapeHtml(project.name).replace(/\s+/, '<br />');
  return `<button class="${classes.join(' ')}" data-project-id="${escapeHtml(project.id)}" type="button"><span class="card-no">${String(index + 1).padStart(2, '0')}</span><span class="project-state">${escapeHtml(project.state)}</span><strong>${name}</strong><span class="project-meta">${escapeHtml(project.type)} · ${monthLabel(project.startDate)} — ${monthLabel(project.endDate)}</span><span class="card-arrow">↗</span>${project.featured ? '<i class="card-orbit"></i>' : ''}</button>`;
}
function renderProjects() {
  const active = projects.filter(project => project.active); const completed = projects.filter(project => !project.active);
  activeProjectGrid.innerHTML = active.map((project, index) => projectCard(project, index)).join('');
  completedProjectGrid.innerHTML = completed.map((project, index) => projectCard(project, index)).join('');
  document.querySelector('#active-count').textContent = active.length;
  document.querySelector('#completed-count').textContent = completed.length;
  document.querySelector('#project-total').textContent = `${projects.length} PROJECTS AVAILABLE`;
  document.querySelectorAll('[data-project-id]').forEach(card => card.addEventListener('click', () => openProject(card.dataset.projectId)));
}
function openProject(projectId, view = 'dashboard') {
  const project = projects.find(item => item.id === projectId); if (!project) return;
  selectedProjectId = project.id; if (ensureProjectInterviews(project.id)) saveInterviewData(); currentProjectName.textContent = project.name; picker.classList.add('is-hidden'); workspace.classList.remove('is-hidden'); render(menus[view] ? view : 'dashboard');
}
function setProjectModal(open) { projectModal.classList.toggle('is-hidden', !open); if (open) window.setTimeout(() => createProjectForm.elements.name.focus(), 0); }

const menus = {
  dashboard: ['진행 관리', '진행 현황'], wbs: ['진행 관리', 'WBS'], weekly: ['진행 관리', '주간업무 실적'], minutes: ['진행 관리', '회의록'], issues: ['진행 관리', '이슈 관리'],
  'project-overview': ['프로젝트 준비', '프로젝트 개요'], 'project-members': ['프로젝트 준비', '조직 및 역할'], 'project-documents': ['프로젝트 준비', '착수 산출물'],
  analysis: ['분석', '업무현황 분석'], 'as-is': ['분석', 'As-Is 분석'], interviews: ['분석', '현업 인터뷰'], 'key-field': ['설계', 'Key Field 정의'], process: ['설계', '비즈니스 프로세스'], 'design-docs': ['설계', '설계 산출물'],
  development: ['구현', '개발 현황'], testing: ['구현', '테스트 관리'], release: ['구현', '이행 관리']
};

function notice(message) { toast.textContent = message; toast.classList.add('show'); window.setTimeout(() => toast.classList.remove('show'), 2200); }
function heading(title, description, action = '기간: 2026.11.24 — 11.30') { return `<div class="page-heading"><div><p class="eyebrow">${menus[currentView][0].toUpperCase()}</p><h1>${title}</h1></div><div class="date-chip">${action}</div></div>${description ? `<p class="page-description">${description}</p>` : ''}`; }
function badge(type, text) { return `<span class="status ${type}">${text}</span>`; }
let currentView = 'dashboard';

function dashboardView() { return `${heading('프로젝트 진행 현황')}<section class="summary-grid"><article class="summary-card accent"><span class="label">OVERALL PROGRESS</span><strong>42.8%</strong><div class="progress-line"><i style="width:42.8%"></i></div><small>계획 대비 +2.3%P</small></article><article class="summary-card"><span class="label">OPEN ISSUES</span><strong>07</strong><small>긴급 1건 · 주의 2건</small></article><article class="summary-card"><span class="label">THIS WEEK</span><strong>18</strong><small>등록된 주간 실적</small></article><article class="summary-card"><span class="label">NEXT MILESTONE</span><strong>12D</strong><small>통합설계 검토 완료</small></article></section><section class="content-grid"><article class="panel"><div class="panel-head"><h2>주요 WBS 진행 현황</h2><a href="#" data-goto="wbs">전체보기 →</a></div><div class="wbs-row"><strong>FI/CO To-Be 프로세스 정의</strong>${badge('green','정상')}<span>정혜진</span><b class="percent">72%</b></div><div class="wbs-row"><strong>마스터 데이터 정비</strong>${badge('orange','지연')}<span>김도윤</span><b class="percent">48%</b></div><div class="wbs-row"><strong>인터페이스 목록 확정</strong>${badge('green','정상')}<span>박지수</span><b class="percent">63%</b></div><div class="wbs-row"><strong>권한 설계 기준 수립</strong>${badge('gray','예정')}<span>이민서</span><b class="percent">15%</b></div></article><article class="panel"><div class="panel-head"><h2>최근 이슈</h2><a href="#" data-goto="issues">전체보기 →</a></div><div class="issue"><i class="issue-level"></i><div><h3>CO 원가센터 매핑 기준 미확정</h3><p>결정 필요 · 12/02까지</p></div><small>ISS-024</small></div><div class="issue"><i class="issue-level yellow"></i><div><h3>Legacy 추출 파일 지연</h3><p>조치 중 · 데이터팀 확인</p></div><small>ISS-023</small></div><div class="issue"><i class="issue-level yellow"></i><div><h3>구매 프로세스 인터뷰 일정</h3><p>일정 조율 필요</p></div><small>ISS-021</small></div></article></section><section class="content-grid"><article class="panel"><div class="panel-head"><h2>이번 주 실적</h2><a href="#" data-goto="weekly">실적 입력 →</a></div><div class="week-list"><div class="week-item"><span class="week-date">11<br>25</span><div><strong>FI/CO 현업 인터뷰 완료</strong><p>결과 정리 및 Action Item 등록</p></div><span>정혜진</span></div><div class="week-item"><span class="week-date">11<br>27</span><div><strong>전환 데이터 표준안 1차 검토</strong><p>핵심 필드 36건 도출</p></div><span>김도윤</span></div></div></article><article class="panel"><div class="panel-head"><h2>다가오는 일정</h2><span class="eyebrow">DECEMBER</span></div><div class="week-list"><div class="week-item"><span class="week-date">12<br>02</span><div><strong>통합 설계 워크숍</strong><p>14:00 · 10F Conference A</p></div></div><div class="week-item"><span class="week-date">12<br>05</span><div><strong>주간 진척 보고</strong><p>16:00 · PMO 회의실</p></div></div></div></article></section>`; }
function tableView(type) { const config = { wbs:['WBS','전체 84개 업무 중 36개가 진행 중입니다.', ['WBS ID','업무명','담당자','기간','진척','상태'], [['1.1.2','FI/CO To-Be 프로세스 정의','정혜진','11/04 — 12/06','72%',badge('green','정상')],['1.2.1','마스터 데이터 정비','김도윤','11/11 — 12/13','48%',badge('orange','지연')],['1.3.3','인터페이스 목록 확정','박지수','11/18 — 12/20','63%',badge('green','정상')],['1.4.1','권한 설계 기준 수립','이민서','12/02 — 12/27','15%',badge('gray','예정')]]], weekly:['주간업무 실적','이번 주 팀원별 업무 실적을 확인하고 등록합니다.', ['작성자','업무 내용','연결 WBS','일자','상태',''], [['정혜진','FI/CO 현업 인터뷰 결과 정리','1.1.2','11/25',badge('green','승인'),'<span class="avatar-sm">JH</span>'],['김도윤','전환 데이터 표준안 검토','1.2.1','11/27',badge('green','승인'),'<span class="avatar-sm">KD</span>'],['박지수','인터페이스 대상 시스템 협의','1.3.3','11/28',badge('gray','작성 중'),'<span class="avatar-sm">PJ</span>']]], minutes:['회의록','프로젝트 회의와 인터뷰 내용을 기록하고 Action Item을 관리합니다.', ['회의명','일시','참석자','Action Item','작성자','상태'], [['FI/CO 현업 인터뷰','2026.11.25','6명','4건','정혜진',badge('green','완료')],['전환 데이터 협의체','2026.11.27','8명','3건','김도윤',badge('orange','확인 필요')],['주간 PMO 회의','2026.11.28','5명','2건','박지수',badge('green','완료')]]], issues:['이슈 관리','해결이 필요한 이슈를 우선순위에 따라 관리합니다.', ['이슈 ID','제목','담당자','기한','우선순위','상태'], [['ISS-024','CO 원가센터 매핑 기준 미확정','이민서','12/02',badge('orange','긴급'),badge('orange','진행 중')],['ISS-023','Legacy 추출 파일 지연','김도윤','12/04',badge('orange','높음'),badge('green','조치 중')],['ISS-021','구매 프로세스 인터뷰 일정','박지수','12/06',badge('gray','보통'),badge('gray','등록')]]]}[type]; return `${heading(config[0],config[1])}<div class="data-table"><table><thead><tr>${config[2].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${config[3].map(row=>`<tr>${row.map((x,i)=>`<td class="${i===1?'table-title':''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
function designView(type) { const config = type === 'key-field' ? ['Key Field 정의','업무 영역별 핵심 데이터 필드를 정의하고 변경 이력을 관리합니다.',['모듈','Key Field','설명','소유 부서','상태'],[['FI','Profit Center','손익 책임 단위를 식별하는 관리회계 기준','재무팀',badge('green','확정')],['CO','Cost Center','비용 발생 조직을 관리하는 기준','경영관리팀',badge('orange','검토 중')],['MM','Material Group','자재 분류 및 구매 분석 기준','구매팀',badge('green','확정')],['SD','Sales Organization','판매 조직 단위 및 책임 영역','영업팀',badge('gray','초안')]]] : ['비즈니스 프로세스','현업 프로세스를 단계별로 정의하고 To-Be 설계와 연결합니다.',['프로세스','업무 영역','담당 부서','연결 Key Field','상태'],[['P2P · 구매요청~지급','MM / FI','구매팀','Material Group, Cost Center',badge('green','정의 완료')],['O2C · 주문~수금','SD / FI','영업팀','Sales Organization',badge('orange','인터뷰 중')],['R2R · 결산~보고','FI / CO','재무팀','Profit Center, Cost Center',badge('gray','예정')]]]; return `${heading(config[0],config[1])}<section class="summary-grid"><article class="summary-card accent"><span class="label">${type === 'key-field' ? 'DEFINED FIELDS' : 'MAPPED PROCESSES'}</span><strong>${type === 'key-field' ? '36' : '12'}</strong><small>이번 주 ${type === 'key-field' ? '4개' : '2개'} 항목 업데이트</small></article><article class="summary-card"><span class="label">CONFIRMED</span><strong>${type === 'key-field' ? '24' : '5'}</strong><small>현업 검토 완료</small></article><article class="summary-card"><span class="label">IN REVIEW</span><strong>${type === 'key-field' ? '8' : '4'}</strong><small>의사결정 대기</small></article><article class="summary-card"><span class="label">DRAFT</span><strong>${type === 'key-field' ? '4' : '3'}</strong><small>초안 작성 중</small></article></section><div class="data-table" style="margin-top:15px"><table><thead><tr>${config[2].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${config[3].map(row=>`<tr>${row.map((x,i)=>`<td class="${i===1?'table-title':''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
function simpleView(view) { const labels = { 'project-overview':'프로젝트 개요','project-members':'조직 및 역할','project-documents':'착수 산출물',analysis:'업무현황 분석','as-is':'As-Is 분석','design-docs':'설계 산출물',development:'개발 현황',testing:'테스트 관리',release:'이행 관리' }; const title=labels[view]; return `${heading(title,'이 화면은 샘플 화면입니다. 실제 업무 데이터와 연결하면 목록과 상세 내용을 관리할 수 있습니다.')}<section class="empty-state"><span class="empty-icon">+</span><h2>${title} 화면을 준비하고 있습니다</h2><p>필요한 입력 항목과 관리 방식을 정하면<br />이 화면에 맞춰 구현할 수 있습니다.</p><button type="button" class="add-demo">샘플 항목 추가</button></section>`; }
function wbsView() {
  const entries = currentProjectWbs();
  const importedIds = new Set(entries.map(item => item.catalogId));
  const available = wbsCatalog.filter(item => !importedIds.has(item.id));
  const rows = entries.length ? entries.map(item => `<tr class="wbs-level-${item.level || 3}"><td>${escapeHtml(item.code)}</td><td class="table-title">${escapeHtml(item.name)}<span class="table-sub">${escapeHtml(item.description)}</span></td><td>${escapeHtml(item.module)}</td><td><input class="wbs-cell-input" data-wbs-field="owner" data-wbs-id="${escapeHtml(item.catalogId)}" value="${escapeHtml(item.owner || '')}" placeholder="담당자" /></td><td><input class="wbs-cell-input" data-wbs-field="plannedStart" data-wbs-id="${escapeHtml(item.catalogId)}" value="${escapeHtml(item.plannedStart || '')}" type="date" /></td><td><input class="wbs-cell-input" data-wbs-field="plannedEnd" data-wbs-id="${escapeHtml(item.catalogId)}" value="${escapeHtml(item.plannedEnd || '')}" type="date" /></td><td><input class="wbs-cell-input wbs-progress-input" data-wbs-field="progress" data-wbs-id="${escapeHtml(item.catalogId)}" value="${escapeHtml(item.progress || '0%')}" /></td><td><select class="wbs-cell-input" data-wbs-field="status" data-wbs-id="${escapeHtml(item.catalogId)}"><option ${item.status === '예정' ? 'selected' : ''}>예정</option><option ${item.status === '진행 중' ? 'selected' : ''}>진행 중</option><option ${item.status === '완료' ? 'selected' : ''}>완료</option><option ${item.status === '지연' ? 'selected' : ''}>지연</option></select></td><td><button class="row-action" data-project-wbs-remove="${escapeHtml(item.catalogId)}" type="button">제외</button></td></tr>`).join('') : '<tr><td class="empty-table" colspan="9">아직 이 프로젝트에 등록된 WBS가 없습니다. 공통 WBS 항목에서 필요한 항목을 불러오세요.</td></tr>';
  const importer = available.length ? available.map(item => `<label class="wbs-import-option"><input name="wbsIds" value="${escapeHtml(item.id)}" type="checkbox" /><span><b>${escapeHtml(item.code)} · ${escapeHtml(item.name)}</b><small>${escapeHtml(item.module)} · ${escapeHtml(item.description)}</small></span></label>`).join('') : '<p class="empty-import">불러올 수 있는 WBS 항목이 없습니다.</p>';
  return `${heading('WBS','프로젝트별 WBS입니다. 담당자·계획 일정·진척·상태를 입력하면 즉시 이 프로젝트에 저장됩니다.','PROJECT WBS')}<section class="wbs-toolbar"><div><strong>${entries.length}개</strong><span>이 프로젝트에 저장된 WBS 항목</span></div><button class="new-button" id="toggle-wbs-import" type="button">+ WBS 항목 추가</button></section><form class="wbs-importer is-hidden" id="wbs-import-form"><div class="wbs-import-head"><div><p class="eyebrow">WBS MASTER</p><h2>공통 WBS 항목 선택</h2></div><button class="text-button" id="close-wbs-import" type="button">닫기</button></div><div class="wbs-import-list">${importer}</div><div class="form-actions"><button class="button-secondary" id="cancel-wbs-import" type="button">취소</button><button class="create-project-button" type="submit">선택 항목 저장</button></div></form><div class="data-table project-wbs-table"><table><thead><tr><th>WBS ID</th><th>업무명</th><th>모듈</th><th>담당자</th><th>계획 시작</th><th>계획 종료</th><th>진척</th><th>상태</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function bindWbsView() {
  const importer = document.querySelector('#wbs-import-form');
  document.querySelector('#toggle-wbs-import')?.addEventListener('click', () => importer.classList.remove('is-hidden'));
  document.querySelector('#close-wbs-import')?.addEventListener('click', () => importer.classList.add('is-hidden'));
  document.querySelector('#cancel-wbs-import')?.addEventListener('click', () => importer.classList.add('is-hidden'));
  importer?.addEventListener('submit', event => { event.preventDefault(); const ids = new Set(new FormData(importer).getAll('wbsIds')); if (!ids.size) { notice('불러올 WBS 항목을 선택해 주세요.'); return; } const existing = currentProjectWbs(); const additions = wbsCatalog.filter(item => ids.has(item.id)).map(item => ({ ...item, catalogId:item.id, owner:item.owner || '미지정', plannedStart:'', plannedEnd:'', progress:'0%', status:'예정' })); projectWbs[selectedProjectId] = [...existing, ...additions]; saveWbsData(); render('wbs'); notice(`${additions.length}개 WBS 항목을 불러왔습니다.`); });
  document.querySelectorAll('[data-project-wbs-remove]').forEach(button => button.addEventListener('click', () => { projectWbs[selectedProjectId] = currentProjectWbs().filter(item => item.catalogId !== button.dataset.projectWbsRemove); saveWbsData(); render('wbs'); }));
  document.querySelectorAll('[data-wbs-field]').forEach(field => field.addEventListener('change', () => { const item = currentProjectWbs().find(entry => entry.catalogId === field.dataset.wbsId); if (!item) return; item[field.dataset.wbsField] = field.value; saveWbsData(); notice('WBS 일정 정보가 저장되었습니다.'); }));
}

let selectedInterviewModule = null;
const interviewModuleLabels = { SD:'SD · 영업관리', MM:'MM · 구매관리', PP:'PP · 생산관리', FI:'FI · 재무회계', CO:'CO · 관리회계' };
function interviewModuleLabel(module) { return interviewModuleNames[module] ? `${module} · ${interviewModuleNames[module]}` : interviewModuleLabels[module] || module; }
Object.entries(interviewModuleNames).forEach(([module, name]) => { interviewModuleLabels[module] = `${module} · ${name}`; });
function interviewsView() {
  const entries = currentProjectInterviews();
  const modules = [...interviewModules, ...entries.map(item => item.module).filter(module => module !== 'HCM' && !interviewModules.includes(module))];
  if (!selectedInterviewModule || !modules.includes(selectedInterviewModule)) {
    const cards = modules.map(module => { const count = entries.filter(item => item.module === module).length; return `<button class="interview-module-card" data-interview-module="${escapeHtml(module)}" type="button"><span>AS-IS INTERVIEW</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabels[module] || module)} · ${count}개 항목</small><b>항목 보기 →</b></button>`; }).join('');
    return `${heading('현업 인터뷰','분석할 SAP 모듈을 선택하면 프로젝트별 As-Is 업무현황 분석 항목을 확인하고 수정할 수 있습니다.','MODULE SELECT')}<section class="interview-module-grid">${cards || '<p class="empty-import">등록된 현업 인터뷰 모듈이 없습니다.</p>'}</section>`;
  }
  const moduleEntries = entries.filter(item => item.module === selectedInterviewModule);
  const rows = moduleEntries.length ? moduleEntries.map(item => `<tr><td><input class="interview-cell-input" data-interview-field="level1" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level1 || '')}" aria-label="1레벨" /></td><td><input class="interview-cell-input" data-interview-field="level2" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level2 || '')}" aria-label="2레벨" /></td><td><textarea class="interview-cell-input interview-textarea" data-interview-field="description" data-interview-id="${escapeHtml(item.id)}" aria-label="프로세스 설명">${escapeHtml(item.description || '')}</textarea></td><td><textarea class="interview-cell-input interview-textarea" data-interview-field="questions" data-interview-id="${escapeHtml(item.id)}" aria-label="프로세스 질의">${escapeHtml(item.questions || '')}</textarea></td><td><input class="interview-cell-input" data-interview-field="interviewer" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.interviewer || '')}" aria-label="담당자" /></td><td><select class="interview-cell-input" data-interview-field="status" data-interview-id="${escapeHtml(item.id)}" aria-label="상태"><option ${item.status === '예정' ? 'selected' : ''}>예정</option><option ${item.status === '일정 협의' ? 'selected' : ''}>일정 협의</option><option ${item.status === '진행 중' ? 'selected' : ''}>진행 중</option><option ${item.status === '완료' ? 'selected' : ''}>완료</option></select></td><td><button class="row-action muted-action" data-project-interview-remove="${escapeHtml(item.id)}" type="button">삭제</button></td></tr>`).join('') : '<tr><td class="empty-table" colspan="7">등록된 인터뷰 항목이 없습니다.</td></tr>';
  return `${heading(`${selectedInterviewModule} As-Is 업무현황 분석서`,'레벨별 업무 프로세스와 인터뷰 질의를 프로젝트 상황에 맞게 직접 수정할 수 있습니다.','AS-IS INTERVIEW')}<section class="module-detail-nav"><button class="module-back-button" id="back-to-interview-modules" type="button"><i>←</i><span><small>MODULE LIST</small><b>모듈 선택으로 돌아가기</b></span></button><div class="module-detail-context"><span>SELECTED MODULE</span><strong>${escapeHtml(selectedInterviewModule)}</strong><small>${escapeHtml(interviewModuleLabels[selectedInterviewModule] || '')} · ${moduleEntries.length}개 항목</small></div><button class="new-button" id="toggle-interview-add" type="button">+ 항목 추가</button></section><form class="master-add-panel is-hidden" id="project-interview-add-form"><h2>${escapeHtml(selectedInterviewModule)} 인터뷰 항목 추가</h2><div class="interview-add-fields"><input name="level1" placeholder="1레벨 *" aria-label="1레벨 필수" required maxlength="40" /><input name="level2" placeholder="2레벨 *" aria-label="2레벨 필수" required maxlength="100" /><input name="interviewer" placeholder="담당자" aria-label="담당자" maxlength="40" /><select name="status" aria-label="상태"><option>예정</option><option>일정 협의</option><option>진행 중</option><option>완료</option></select></div><textarea class="interview-add-textarea" name="description" placeholder="프로세스 설명" aria-label="프로세스 설명"></textarea><textarea class="interview-add-textarea" name="questions" placeholder="프로세스 질의 (줄바꿈으로 여러 질문 입력)" aria-label="프로세스 질의"></textarea><div class="form-actions"><button class="button-secondary" id="cancel-interview-add" type="button">취소</button><button class="create-project-button" type="submit">항목 추가</button></div></form><div class="data-table project-interview-table"><table><thead><tr><th>1레벨</th><th>2레벨</th><th>프로세스 설명</th><th>프로세스 질의</th><th>담당자</th><th>상태</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function bindInterviewsView() {
  document.querySelectorAll('[data-interview-module]').forEach(button => button.addEventListener('click', () => { selectedInterviewModule = button.dataset.interviewModule; render('interviews'); }));
  document.querySelector('#back-to-interview-modules')?.addEventListener('click', () => { selectedInterviewModule = null; render('interviews'); });
  const form = document.querySelector('#project-interview-add-form');
  document.querySelector('#toggle-interview-add')?.addEventListener('click', () => form.classList.remove('is-hidden'));
  document.querySelector('#cancel-interview-add')?.addEventListener('click', () => { form.reset(); form.classList.add('is-hidden'); });
  form?.addEventListener('submit', event => { event.preventDefault(); const values = new FormData(form); const level1 = values.get('level1').trim(); const level2 = values.get('level2').trim(); if (!level1 || !level2) { notice('1레벨과 2레벨을 입력해 주세요.'); return; } const item = { id:`project-interview-${Date.now()}`, templateId:'', module:selectedInterviewModule, level1, level2, description:values.get('description').trim(), questions:values.get('questions').trim(), interviewer:values.get('interviewer').trim(), scheduledDate:'', status:values.get('status'), note:'' }; currentProjectInterviews().push(item); saveInterviewData(); render('interviews'); notice('프로젝트 인터뷰 항목을 추가했습니다.'); });
  document.querySelectorAll('[data-project-interview-remove]').forEach(button => button.addEventListener('click', () => { projectInterviews[selectedProjectId] = currentProjectInterviews().filter(item => item.id !== button.dataset.projectInterviewRemove); saveInterviewData(); render('interviews'); notice('인터뷰 항목을 삭제했습니다.'); }));
  document.querySelectorAll('[data-interview-field]').forEach(field => field.addEventListener('change', () => { const item = currentProjectInterviews().find(entry => entry.id === field.dataset.interviewId); if (!item) return; item[field.dataset.interviewField] = field.value; saveInterviewData(); notice('프로젝트 인터뷰 항목을 저장했습니다.'); }));
}

let currentAdminView = 'projects';
let editingMasterWbsId = null;
function adminProjectsView() { const cards = projects.map(project => `<article class="admin-project-card" data-open-project="${escapeHtml(project.id)}" role="button" tabindex="0" aria-label="${escapeHtml(project.name)} 프로젝트 열기"><div><span>${escapeHtml(project.state)}</span><h2>${escapeHtml(project.name)}</h2><p>${escapeHtml(project.type)} · ${escapeHtml(monthLabel(project.startDate))} — ${escapeHtml(monthLabel(project.endDate))}</p></div><div><small>등록 WBS ${projectWbs[project.id]?.length || 0}개</small><span class="row-action">프로젝트 열기 →</span></div></article>`).join(''); return `<div class="admin-page-heading"><p class="eyebrow">PROJECT ADMIN</p><h1>프로젝트 관리</h1></div><div class="admin-page-action"><button class="new-button" id="admin-create-project" type="button">+ 프로젝트 생성</button></div><section class="admin-project-list">${cards}</section>`; }
function downloadWbsCatalog() { const escapeCsv = value => `"${String(value ?? '').replaceAll('"', '""')}"`; const rows = [['WBS ID','Level','업무명','모듈','담당자','산출물'], ...wbsCatalog.map(item => [item.code, item.level || '', item.name, item.module, item.owner, item.description])]; const csv = `\uFEFF${rows.map(row => row.map(escapeCsv).join(',')).join('\r\n')}`; const url = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `WBS_템플릿_${new Date().toISOString().slice(0, 10)}.csv`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url); }
function adminWbsView() {
  const input = (field, value, label) => `<input class="master-wbs-input" data-master-wbs-field="${field}" value="${escapeHtml(value || '')}" aria-label="${label}" />`;
  const rows = wbsCatalog.length ? wbsCatalog.map(item => {
    const editing = item.id === editingMasterWbsId;
    const level = item.level || String(item.code).split('.').filter(Boolean).length;
    const fields = editing ? `<td>${level}</td><td>${input('code', item.code, 'WBS ID')}</td><td>${input('name', item.name, '업무명')}</td><td>${input('module', item.module, '모듈')}</td><td>${input('description', item.description, '산출물')}</td>` : `<td>${level}</td><td>${escapeHtml(item.code)}</td><td class="table-title">${escapeHtml(item.name)}</td><td>${escapeHtml(item.module)}</td><td>${escapeHtml(item.description)}</td>`;
    const actions = editing ? `<button class="row-action" data-master-wbs-save="${escapeHtml(item.id)}" type="button">저장</button><button class="row-action muted-action" data-master-wbs-cancel type="button">취소</button>` : `<button class="row-action" data-master-wbs-edit="${escapeHtml(item.id)}" type="button">수정</button><button class="row-action muted-action" data-master-wbs-remove="${escapeHtml(item.id)}" type="button">삭제</button>`;
    return `<tr><td><input class="master-wbs-check" data-master-wbs-select="${escapeHtml(item.id)}" type="checkbox" aria-label="${escapeHtml(item.name)} 선택" ${editing ? 'disabled' : ''} /></td>${fields}<td class="master-wbs-actions">${actions}</td></tr>`;
  }).join('') : '<tr><td class="empty-table" colspan="7">등록된 공통 WBS 항목이 없습니다.</td></tr>';
  return `<div class="admin-page-heading"><p class="eyebrow">WBS MASTER</p><h1>WBS 항목 관리</h1></div><section class="master-add-panel"><h2>공통 WBS 항목 추가</h2><form id="master-wbs-form"><input name="code" placeholder="WBS ID * (예: 2.1.1)" aria-label="WBS ID 필수" required maxlength="20" /><input name="name" placeholder="WBS 업무명 *" aria-label="WBS 업무명 필수" required maxlength="60" /><input name="module" placeholder="모듈 (선택)" aria-label="모듈 선택 입력" maxlength="20" /><input name="description" placeholder="산출물 (선택)" aria-label="산출물 선택 입력" maxlength="100" /><button class="create-project-button" type="submit">항목 추가</button></form></section><div class="wbs-master-toolbar"><span>총 ${wbsCatalog.length}개 항목</span><div class="wbs-master-actions"><button class="button-secondary" id="download-wbs-catalog" type="button">Excel 다운로드</button><button class="button-secondary" id="delete-selected-master-wbs" type="button">선택 삭제</button></div></div><div class="data-table master-wbs-table"><table><thead><tr><th><input id="select-all-master-wbs" type="checkbox" aria-label="전체 선택" /></th><th>Level</th><th>WBS ID</th><th>업무명</th><th>모듈</th><th>산출물</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
let editingInterviewTemplateId = null;
function adminInterviewView() {
  const input = (field, value, label) => `<input class="master-wbs-input" data-master-interview-field="${field}" value="${escapeHtml(value || '')}" aria-label="${label}" />`;
  const rows = interviewCatalog.length ? interviewCatalog.map(item => {
    const editing = item.id === editingInterviewTemplateId;
    const fields = editing ? `<td>${input('module', item.module, '모듈')}</td><td>${input('level1', item.level1, '1레벨')}</td><td>${input('level2', item.level2, '2레벨')}</td><td>${input('description', item.description, '프로세스 설명')}</td><td>${input('questions', item.questions, '프로세스 질의')}</td>` : `<td>${escapeHtml(item.module)}</td><td>${escapeHtml(item.level1)}</td><td class="table-title">${escapeHtml(item.level2)}</td><td>${escapeHtml(item.description)}</td><td>${escapeHtml(item.questions).replaceAll('\n', '<br />')}</td>`;
    const actions = editing ? `<button class="row-action" data-master-interview-save="${escapeHtml(item.id)}" type="button">저장</button><button class="row-action muted-action" data-master-interview-cancel type="button">취소</button>` : `<button class="row-action" data-master-interview-edit="${escapeHtml(item.id)}" type="button">수정</button><button class="row-action muted-action" data-master-interview-remove="${escapeHtml(item.id)}" type="button">삭제</button>`;
    return `<tr>${fields}<td class="master-wbs-actions">${actions}</td></tr>`;
  }).join('') : '<tr><td class="empty-table" colspan="6">등록된 현업 인터뷰 템플릿이 없습니다.</td></tr>';
  return `<div class="admin-page-heading"><p class="eyebrow">INTERVIEW MASTER</p><h1>현업 인터뷰 항목 관리</h1><p>새 프로젝트 생성 시 아래 템플릿이 해당 프로젝트의 모듈별 As-Is 분석 항목으로 자동 복사됩니다.</p></div><section class="master-add-panel"><h2>현업 인터뷰 템플릿 추가</h2><form id="master-interview-form" class="interview-master-form"><input name="module" placeholder="모듈 * (예: FI)" aria-label="모듈 필수" required maxlength="20" /><input name="level1" placeholder="1레벨 *" aria-label="1레벨 필수" required maxlength="40" /><input name="level2" placeholder="2레벨 *" aria-label="2레벨 필수" required maxlength="100" /><input name="description" placeholder="프로세스 설명" aria-label="프로세스 설명" maxlength="300" /><input name="questions" placeholder="프로세스 질의" aria-label="프로세스 질의" maxlength="800" /><button class="create-project-button" type="submit">항목 추가</button></form></section><div class="wbs-master-toolbar"><span>총 ${interviewCatalog.length}개 템플릿</span></div><div class="data-table master-interview-table"><table><thead><tr><th>모듈</th><th>1레벨</th><th>2레벨</th><th>프로세스 설명</th><th>프로세스 질의</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function bindMasterInterviewEditing(table) {
  table.addEventListener('click', event => {
    const edit = event.target.closest('[data-master-interview-edit]'); const cancel = event.target.closest('[data-master-interview-cancel]'); const save = event.target.closest('[data-master-interview-save]'); const remove = event.target.closest('[data-master-interview-remove]');
    if (edit) { editingInterviewTemplateId = edit.dataset.masterInterviewEdit; renderAdmin('interview-master'); return; }
    if (cancel) { editingInterviewTemplateId = null; renderAdmin('interview-master'); return; }
    if (remove) { interviewCatalog = interviewCatalog.filter(item => item.id !== remove.dataset.masterInterviewRemove); saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 삭제했습니다.'); return; }
    if (!save) return;
    const item = interviewCatalog.find(entry => entry.id === save.dataset.masterInterviewSave); const row = save.closest('tr'); const value = field => row.querySelector(`[data-master-interview-field="${field}"]`)?.value.trim() || ''; const module = value('module').toUpperCase(); const level1 = value('level1'); const level2 = value('level2');
    if (!module || !level1 || !level2) { notice('모듈, 1레벨, 2레벨을 입력해 주세요.'); return; }
    Object.assign(item, { module, level1, level2, description:value('description'), questions:value('questions') }); editingInterviewTemplateId = null; saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 수정했습니다.');
  });
}
function renderAdmin(view = currentAdminView) { currentAdminView = view; try { sessionStorage.setItem(adminStateKey, view); } catch (_) { /* browser storage can be unavailable */ } const views = { projects:adminProjectsView, 'wbs-master':adminWbsView, 'interview-master':adminInterviewView }; adminViewRoot.innerHTML = (views[view] || views.projects)(); document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('active', button.dataset.adminView === view)); const titles = { projects:'프로젝트 관리', 'wbs-master':'WBS 항목 관리', 'interview-master':'현업 인터뷰 항목 관리' }; document.querySelector('.admin-header > span').textContent = titles[view] || titles.projects; document.querySelector('#admin-create-project')?.addEventListener('click', () => setProjectModal(true)); document.querySelectorAll('[data-open-project]').forEach(card => { const open = () => { adminWorkspace.classList.add('is-hidden'); openProject(card.dataset.openProject); }; card.addEventListener('click', open); card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } }); }); document.querySelector('#master-wbs-form')?.addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.currentTarget); const code = normalizeWbsCode(form.get('code')); const name = form.get('name').trim(); if (!code || !name) { notice('WBS ID와 업무명을 입력해 주세요.'); return; } if (wbsCatalog.some(item => normalizeWbsCode(item.code) === code)) { notice(`WBS ID ${code}는 이미 등록되어 있습니다.`); return; } wbsCatalog.push({ id:`wbs-${Date.now()}`, code, level:code.split('.').length, name, module:form.get('module').trim(), description:form.get('description').trim() }); saveWbsData(); renderAdmin('wbs-master'); }); document.querySelectorAll('[data-master-wbs-remove]').forEach(button => button.addEventListener('click', () => { wbsCatalog = wbsCatalog.filter(item => item.id !== button.dataset.masterWbsRemove); saveWbsData(); renderAdmin('wbs-master'); })); const selectAll = document.querySelector('#select-all-master-wbs'); const choices = [...document.querySelectorAll('[data-master-wbs-select]')]; selectAll?.addEventListener('change', () => choices.forEach(choice => { choice.checked = selectAll.checked; })); document.querySelector('#delete-selected-master-wbs')?.addEventListener('click', () => { const ids = new Set(choices.filter(choice => choice.checked).map(choice => choice.dataset.masterWbsSelect)); if (!ids.size) { notice('삭제할 WBS 항목을 선택해 주세요.'); return; } wbsCatalog = wbsCatalog.filter(item => !ids.has(item.id)); saveWbsData(); renderAdmin('wbs-master'); notice(`${ids.size}개 WBS 항목을 삭제했습니다.`); }); document.querySelector('#master-interview-form')?.addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.currentTarget); const department = form.get('department').trim(); const title = form.get('title').trim(); if (!department || !title) { notice('부서와 인터뷰 항목을 입력해 주세요.'); return; } interviewCatalog.push({ id:`interview-${Date.now()}`, department, title, owner:form.get('owner').trim(), description:form.get('description').trim() }); saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 추가했습니다.'); }); const interviewTable = adminViewRoot.querySelector('.master-interview-table table'); if (interviewTable) bindMasterInterviewEditing(interviewTable); if (view === 'wbs-master') addWbsToolbarFeatures(); }

function renderAdmin(view = currentAdminView) {
  currentAdminView = view;
  try { sessionStorage.setItem(adminStateKey, view); } catch (_) { /* browser storage can be unavailable */ }
  const views = { projects:adminProjectsView, 'wbs-master':adminWbsView, 'interview-master':adminInterviewView };
  adminViewRoot.innerHTML = (views[view] || views.projects)();
  document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('active', button.dataset.adminView === view));
  const titles = { projects:'프로젝트 관리', 'wbs-master':'WBS 항목 관리', 'interview-master':'현업 인터뷰 항목 관리' };
  document.querySelector('.admin-header > span').textContent = titles[view] || titles.projects;
  document.querySelector('#admin-create-project')?.addEventListener('click', () => setProjectModal(true));
  document.querySelectorAll('[data-open-project]').forEach(card => { const open = () => { adminWorkspace.classList.add('is-hidden'); openProject(card.dataset.openProject); }; card.addEventListener('click', open); card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } }); });
  document.querySelector('#master-wbs-form')?.addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.currentTarget); const code = normalizeWbsCode(form.get('code')); const name = form.get('name').trim(); if (!code || !name) { notice('WBS ID와 업무명을 입력해 주세요.'); return; } if (wbsCatalog.some(item => normalizeWbsCode(item.code) === code)) { notice(`WBS ID ${code}는 이미 등록되어 있습니다.`); return; } wbsCatalog.push({ id:`wbs-${Date.now()}`, code, level:code.split('.').length, name, module:form.get('module').trim(), description:form.get('description').trim() }); saveWbsData(); renderAdmin('wbs-master'); });
  document.querySelectorAll('[data-master-wbs-remove]').forEach(button => button.addEventListener('click', () => { wbsCatalog = wbsCatalog.filter(item => item.id !== button.dataset.masterWbsRemove); saveWbsData(); renderAdmin('wbs-master'); }));
  const selectAll = document.querySelector('#select-all-master-wbs'); const choices = [...document.querySelectorAll('[data-master-wbs-select]')];
  selectAll?.addEventListener('change', () => choices.forEach(choice => { choice.checked = selectAll.checked; }));
  document.querySelector('#delete-selected-master-wbs')?.addEventListener('click', () => { const ids = new Set(choices.filter(choice => choice.checked).map(choice => choice.dataset.masterWbsSelect)); if (!ids.size) { notice('삭제할 WBS 항목을 선택해 주세요.'); return; } wbsCatalog = wbsCatalog.filter(item => !ids.has(item.id)); saveWbsData(); renderAdmin('wbs-master'); notice(`${ids.size}개 WBS 항목을 삭제했습니다.`); });
  document.querySelector('#master-interview-form')?.addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.currentTarget); const module = form.get('module').trim().toUpperCase(); const level1 = form.get('level1').trim(); const level2 = form.get('level2').trim(); if (!module || !level1 || !level2) { notice('모듈, 1레벨, 2레벨을 입력해 주세요.'); return; } interviewCatalog.push({ id:`interview-${Date.now()}`, module, level1, level2, description:form.get('description').trim(), questions:form.get('questions').trim(), owner:'' }); saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 추가했습니다.'); });
  const interviewTable = adminViewRoot.querySelector('.master-interview-table table'); if (interviewTable) bindMasterInterviewEditing(interviewTable);
  if (view === 'wbs-master') addWbsToolbarFeatures();
}

let selectedAdminInterviewModule = null;
function adminInterviewView() {
  const modules = [...interviewModules];
  if (!selectedAdminInterviewModule || !modules.includes(selectedAdminInterviewModule)) {
    const cards = modules.map(module => { const count = interviewCatalog.filter(item => item.module === module).length; return `<button class="interview-module-card" data-admin-interview-module="${escapeHtml(module)}" type="button"><span>INTERVIEW MASTER</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabels[module] || module)} · ${count}개 템플릿</small><b>항목 관리 →</b></button>`; }).join('');
    return `<div class="admin-page-heading"><p class="eyebrow">INTERVIEW MASTER</p><h1>현업 인터뷰 항목 관리</h1><p>관리할 SAP 모듈을 선택하세요. 선택한 모듈 안에서 As-Is 분석 항목을 등록하고 관리할 수 있습니다.</p></div><section class="master-add-panel interview-module-create"><h2>새 모듈 추가</h2><form id="interview-module-add-form"><input name="module" placeholder="모듈 코드 * (예: QM)" aria-label="모듈 코드 필수" required maxlength="20" /><button class="create-project-button" type="submit">모듈 추가</button></form></section><section class="interview-module-grid">${cards || '<p class="empty-import">등록된 현업 인터뷰 모듈이 없습니다.</p>'}</section>`;
  }
  const module = selectedAdminInterviewModule;
  const input = (field, value, label) => `<input class="master-wbs-input" data-master-interview-field="${field}" value="${escapeHtml(value || '')}" aria-label="${label}" />`;
  const entries = interviewCatalog.filter(item => item.module === module);
  const rows = entries.map(item => {
    const editing = item.id === editingInterviewTemplateId;
    const fields = editing ? `<td>${input('level1', item.level1, '1레벨')}</td><td>${input('level2', item.level2, '2레벨')}</td><td>${input('description', item.description, '프로세스 설명')}</td><td>${input('questions', item.questions, '프로세스 질의')}<input type="hidden" data-master-interview-field="module" value="${escapeHtml(module)}" /></td>` : `<td>${escapeHtml(item.level1)}</td><td class="table-title">${escapeHtml(item.level2)}</td><td>${escapeHtml(item.description)}</td><td>${escapeHtml(item.questions).replaceAll('\n', '<br />')}</td>`;
    const actions = editing ? `<button class="row-action" data-master-interview-save="${escapeHtml(item.id)}" type="button">저장</button><button class="row-action muted-action" data-master-interview-cancel type="button">취소</button>` : `<button class="row-action" data-master-interview-edit="${escapeHtml(item.id)}" type="button">수정</button><button class="row-action muted-action" data-master-interview-remove="${escapeHtml(item.id)}" type="button">삭제</button>`;
    return `<tr>${fields}<td class="master-wbs-actions">${actions}</td></tr>`;
  }).join('') || '<tr><td class="empty-table" colspan="5">등록된 인터뷰 템플릿이 없습니다.</td></tr>';
  return `<div class="admin-page-heading"><p class="eyebrow">INTERVIEW MASTER · ${escapeHtml(module)}</p><h1>${escapeHtml(module)} 현업 인터뷰 항목</h1><p>이 모듈의 템플릿은 새 프로젝트 생성 시 자동으로 복사됩니다.</p></div><section class="module-detail-nav"><button class="module-back-button" id="back-to-admin-interview-modules" type="button"><i>←</i><span><small>INTERVIEW MODULES</small><b>모듈 선택으로 돌아가기</b></span></button><div class="module-detail-context"><span>SELECTED MODULE</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabels[module] || module)} · ${entries.length}개 템플릿</small></div><button class="button-secondary delete-module-button" id="delete-admin-interview-module" type="button">${escapeHtml(module)} 모듈 삭제</button></section><section class="master-add-panel"><h2>${escapeHtml(module)} 인터뷰 항목 추가</h2><form id="master-interview-form" class="interview-master-form"><input name="module" type="hidden" value="${escapeHtml(module)}" /><input name="level1" placeholder="1레벨 *" aria-label="1레벨 필수" required maxlength="40" /><input name="level2" placeholder="2레벨 *" aria-label="2레벨 필수" required maxlength="100" /><input name="description" placeholder="프로세스 설명" aria-label="프로세스 설명" maxlength="300" /><input name="questions" placeholder="프로세스 질의" aria-label="프로세스 질의" maxlength="800" /><button class="create-project-button" type="submit">항목 추가</button></form></section><div class="wbs-master-toolbar"><span>총 ${entries.length}개 템플릿</span></div><div class="data-table master-interview-table"><table><thead><tr><th>1레벨</th><th>2레벨</th><th>프로세스 설명</th><th>프로세스 질의</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function render(view) { currentView=view; const fn = view === 'dashboard' ? dashboardView : view === 'wbs' ? wbsView : view === 'interviews' ? interviewsView : ['weekly','minutes','issues'].includes(view) ? () => tableView(view) : ['key-field','process'].includes(view) ? () => designView(view) : () => simpleView(view); viewRoot.innerHTML = fn(); [crumbParent.textContent,crumbCurrent.textContent] = menus[view]; document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active',button.dataset.view===view)); document.querySelectorAll('[data-goto]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();render(link.dataset.goto)})); document.querySelector('.add-demo')?.addEventListener('click',()=>notice('샘플 항목이 추가되었습니다.')); if (view === 'wbs') bindWbsView(); if (view === 'interviews') bindInterviewsView(); saveWorkspaceState(); }

renderProjects();
loginForm.addEventListener('submit', event => { event.preventDefault(); const form = new FormData(loginForm); signIn({ userId:form.get('userId').trim(), role:form.get('role') }); });
document.querySelector('#open-create-project').addEventListener('click',()=>setProjectModal(true));
document.querySelector('#create-project-inline').addEventListener('click',()=>setProjectModal(true));
document.querySelector('#open-admin').addEventListener('click',()=>{ picker.classList.add('is-hidden'); workspace.classList.add('is-hidden'); adminWorkspace.classList.remove('is-hidden'); renderAdmin('projects'); });
document.querySelector('#admin-logout').addEventListener('click',signOut);
document.querySelectorAll('[data-admin-view]').forEach(button=>button.addEventListener('click',()=>{ if (button.dataset.adminView === 'interview-master') selectedAdminInterviewModule = null; renderAdmin(button.dataset.adminView); }));
document.querySelector('#close-project-modal').addEventListener('click',()=>setProjectModal(false));
document.querySelector('#cancel-create-project').addEventListener('click',()=>setProjectModal(false));
projectModal.addEventListener('click',event=>{ if (event.target === projectModal) setProjectModal(false); });
createProjectForm.addEventListener('submit',event=>{
  event.preventDefault(); const form = new FormData(createProjectForm); const startDate = form.get('startDate'); const endDate = form.get('endDate');
  if (startDate > endDate) { notice('종료 예정일은 시작일 이후로 입력해 주세요.'); return; }
  const project = { id:`project-${Date.now()}`, name:form.get('name').trim(), type:form.get('type').trim(), startDate, endDate, state:'IN PROGRESS', active:true };
  projects.push(project);
  projectWbs[project.id] = wbsCatalog.map(item => ({ ...item, catalogId:item.id, owner:item.owner || '미지정', plannedStart:'', plannedEnd:'', progress:'0%', status:'예정' }));
  projectInterviews[project.id] = interviewCatalog.map(cloneInterviewTemplate);
  saveWbsData();
  saveInterviewData();
  try { localStorage.setItem('sap-project-hub-projects', JSON.stringify(projects.filter(item => item.id.startsWith('project-')))); } catch (_) { /* creation still works for this session */ }
  renderProjects(); if (!adminWorkspace.classList.contains('is-hidden')) renderAdmin('projects'); createProjectForm.reset(); setProjectModal(false); notice(`${project.name} 프로젝트가 생성되고 WBS·현업 인터뷰 템플릿이 등록되었습니다.`);
});
document.querySelectorAll('.nav-parent').forEach(button=>button.addEventListener('click',()=>button.closest('.nav-group').classList.toggle('open')));
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{ if (button.dataset.view === 'interviews') selectedInterviewModule = null; render(button.dataset.view);document.querySelector('.sidebar').classList.remove('mobile-open');}));
document.querySelector('#mobile-menu').addEventListener('click',()=>document.querySelector('.sidebar').classList.add('mobile-open'));
document.querySelector('#mobile-close').addEventListener('click',()=>document.querySelector('.sidebar').classList.remove('mobile-open'));
document.querySelector('#new-item').addEventListener('click',()=>notice(`${menus[currentView][1]} 항목 등록 기능은 다음 단계에서 연결합니다.`));
document.querySelector('#logout').addEventListener('click',signOut);
document.querySelector('#return-to-admin').addEventListener('click',()=>{ if (currentUser?.role !== 'admin') return; workspace.classList.add('is-hidden'); adminWorkspace.classList.remove('is-hidden'); renderAdmin(currentAdminView); });
adminViewRoot.addEventListener('click', event => { const module = event.target.closest('[data-admin-interview-module]'); if (module) { selectedAdminInterviewModule = module.dataset.adminInterviewModule; renderAdmin('interview-master'); return; } if (event.target.closest('#back-to-admin-interview-modules')) { selectedAdminInterviewModule = null; renderAdmin('interview-master'); return; } if (event.target.closest('#delete-admin-interview-module')) { const targetModule = selectedAdminInterviewModule; const itemCount = interviewCatalog.filter(item => item.module === targetModule).length; if (!window.confirm(`${targetModule} 모듈과 공통 인터뷰 템플릿 ${itemCount}개를 삭제할까요?\n이미 생성된 프로젝트의 인터뷰 데이터는 유지됩니다.`)) return; interviewModules = interviewModules.filter(item => item !== targetModule); interviewCatalog = interviewCatalog.filter(item => item.module !== targetModule); selectedAdminInterviewModule = null; saveInterviewData(); renderAdmin('interview-master'); notice(`${targetModule} 모듈을 삭제했습니다.`); } });
adminViewRoot.addEventListener('submit', event => { const form = event.target.closest('#interview-module-add-form'); if (!form) return; event.preventDefault(); const module = new FormData(form).get('module').trim().toUpperCase(); if (!/^[A-Z][A-Z0-9_-]{0,19}$/.test(module)) { notice('모듈 코드는 영문 대문자, 숫자, 하이픈(-), 밑줄(_)만 사용할 수 있습니다.'); return; } if (interviewModules.includes(module)) { notice(`${module} 모듈은 이미 등록되어 있습니다.`); return; } interviewModules.push(module); saveInterviewData(); selectedAdminInterviewModule = module; renderAdmin('interview-master'); notice(`${module} 모듈을 추가했습니다. 인터뷰 항목을 등록해 주세요.`); });
function parseInterviewLevel2(value) {
  const text = String(value || '').trim();
  const match = text.match(/^(\d+(?:\.\d+)*)\s*(?:[-·]\s*)?(.+)$/);
  return match ? { code:match[1], name:match[2].trim() } : { code:'', name:text };
}
function normalizeInterviewItem(item) {
  const level1Name = String(item.level1Name || item.level1 || item.department || '').trim();
  const legacyLevel2 = String(item.level2 || item.title || '').trim();
  const parsedLevel2 = parseInterviewLevel2(item.level2Name || legacyLevel2);
  const level2Code = String(item.level2Code || parsedLevel2.code || '').trim();
  const level2Name = String(item.level2Name || parsedLevel2.name || '').trim();
  const level1Code = String(item.level1Code || level2Code.split('.')[0] || '').trim();
  return { ...item, module:inferredInterviewModule(item), level1:level1Name, level2:legacyLevel2 || `${level2Code} ${level2Name}`.trim(), level1Code, level1Name, level2Code, level2Name, questions:item.questions || item.note || '', interviewer:item.interviewer || item.owner || '', status:item.status || '예정' };
}
function cloneInterviewTemplate(item) { const template = normalizeInterviewItem(item); return { ...template, templateId:template.id, scheduledDate:'', note:template.note || '' }; }
interviewCatalog = interviewCatalog.map(normalizeInterviewItem);
Object.keys(projectInterviews).forEach(projectId => { if (Array.isArray(projectInterviews[projectId])) projectInterviews[projectId] = projectInterviews[projectId].map(normalizeInterviewItem); });
const fiInterviewSeedVersionKey = 'sap-project-hub-fi-interview-seed-version';
const fiInterviewSeed = [
  { id:'fi-seed-1-1', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.1', level2Name:'계정과목(CoA)', description:'회사의 거래 내역을 회계적 형태로 나타내기 위한 계정과목 Master를 관리하는 프로세스로, 계정과목 체계, 계정의 시스템 등록, 수정, 삭제 등 관리 절차를 포함함', questions:'- 현재 계정과목표 체계는?\n  (예시 계정코드 자릿수, 코드부여 규칙 등)\n- 계정과목 관리 프로세스(생성, 변경)는?\n- 계정과목 관리 주체 부서 및 담당자는 누구입니까?\n- 회계업무 처리를 위해 특이계정과목이 있나요? 있다면 어떤 경우에 사용되는지요?\n  (임시계정, 결산조정계정 등)\n- 연결계획 법인간 계정과목표가 연동되나요?' },
  { id:'fi-seed-1-2', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.2', level2Name:'고객', description:'제품 및 기타자재, 용역 등을 판매하는 영업 매출 거래처 및 기타 미수거래처를 기준정보로 등록하고 관리하는 프로세스', questions:'- 관리되고 있는 고객 마스터 종류 및 체계는?\n  (사업자고객, 회계고객, 기타고객)\n- 고객 마스터 프로세스(생성, 변경)를 설명해주세요.\n- 고객 마스터 관리 주체 부서 및 담당자\n- 1회용 고객 존재 여부 및 발생빈도\n- 고객 마스터 관리 상 특이사항 여부\n- 여신한도 관리여부' },
  { id:'fi-seed-1-3', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.3', level2Name:'구매처', description:'원재료/상품 및 소모품 등을 구매하는 매입 거래처 및 기타 비용 발생 거래처를 기준정보로 등록하고 관리하는 프로세스', questions:'- 관리되고 있는 구매처 마스터 종류 및 체계\n- 구매처 마스터 프로세스(생성, 변경, 삭제)\n- 구매처 마스터 관리 주체 부서 및 담당자\n- 1회용 구매처 존재 여부 및 발생빈도 (일반카드 가맹점 등)\n- 구매처 마스터 관리 상 특이사항 여부' },
  { id:'fi-seed-1-4', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.4', level2Name:'고정자산', description:'유형자산 및 무형자산 마스터에 대한 생성, 변경, 분류에 따른 고정자산정보를 관리하는 프로세스', questions:'- 고정자산 분류 체계(토지, 건물, 구축물, 기계장치 등)\n- 고정자산 마스터 생성 주체 부서 및 담당자\n- 무형자산 종류 및 보유 현황(영업권, 상표권 등)\n- 리스자산 존재 여부\n- 고정자산 실사 계획 여부' },
  { id:'fi-seed-1-5', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.5', level2Name:'은행 마스터', description:'국가별 관리하는 은행키와 각 법인에서 보유하고 있는 은행계좌를 관리하는 프로세스', questions:'- 은행계정 관리 프로세스는 어떻게 되나요?\n- 정기/수시지급에 해당하는 계좌구분\n  (관리 주체, 계좌 수, 주급 통장 관리 여부, 은행조정의 시기 등)' },
  { id:'fi-seed-1-6', module:'FI', level1Code:'1', level1Name:'기준정보', level2Code:'1.6', level2Name:'환율', description:'시스템 내 외화 처리를 위한 환율의 종류 및 등록 프로세스', questions:'- 관리 대상 환율의 종류\n- 현재 환율 관리 프로세스' },
  { id:'fi-seed-2-1', module:'FI', level1Code:'2', level1Name:'일반회계', level2Code:'2.1', level2Name:'일반전표작성', description:'재무회계 내에서 전표 생성을 위한 전표 입력하는 프로세스로 전표 입력, 수정, 역분개 전표 입력 등 포함', questions:'- 일반적인 전표이 기표 및 결재 프로세스(장부반영 시점, 무결재 회계전표 여부)\n- 전표 및 비용 종류(인건비, 예산관리 대상 부서비용 등)\n- 현재 전표 번호 관리 프로세스\n- 법인/개인 신용카드 오픈 시 처리 프로세스\n- 전표 기표 상 특이 프로세스 존재 여부\n- 증빙일자(Document Date)와 회계반영일자(Posting Date) 관리 원칙 현황' },
  { id:'fi-seed-2-2', module:'FI', level1Code:'2', level1Name:'일반회계', level2Code:'2.2', level2Name:'전표관리', description:'현업에서 입력한 재경승인전표(임시전표)/자동승인전표(전기전표)를 출력하고 내부승인 후 전표생성(계층화), 재경에서 이를 승인하고 출력전표/증빙을 정리하여 보관하는 프로세스를 의미함. 미지급금 전표는 자금승인 단계가 추가됨.\n- 전표종류별 입력/승인\n- 전표정리 보관\n\n전표의 종류 및 1달 건수(대략)\n- 외상매출금 전표 건수\n- 미수금 전표 건수\n- 외상매입금 전표 건수\n- 미지급금 전표 건수(일반업체)\n- 미지급금 전표 건수(임직원 경비)\n- 지급전표 건수(업체)\n- 지급전표 건수(임직원관련)\n- 수금전표 건수\n- 인건비 전표 건수(급여, 퇴직급여 및 4대 보험 관련 등)\n- 고정자산 취득 전표 건수\n- 고정자산 감가상각 전표 건수\n- 고정자산 매각 및 폐기 전표 건수', questions:'- 전표 승인 전반적인 프로세스에 대하여 설명해주세요.\n- 현업승인으로 기표되는 전표 종류\n- 실물 전표 출력 보관이 필요한 전표 종류 및 건 수\n- 역분개 전표 입력 권한 통제 여부\n- 현재 발생중인 전표 유형 구분 및 건수(1달 기준)\n- 좌측에서 언급하지 않는 그 외 전표 유형이 있다면 언급해주세요.' },
  { id:'fi-seed-2-3', module:'FI', level1Code:'2', level1Name:'일반회계', level2Code:'2.3', level2Name:'원장관리', description:'총계정원장, 보조원장 및 재무제표의 계정별 관리 및 분석/검증 프로세스', questions:'- 현재 관리중인 주요 회계 Report\n- 향후 필요한 회계 Report' },
  { id:'fi-seed-3-1', module:'FI', level1Code:'3', level1Name:'채권관리', level2Code:'3.1', level2Name:'송장처리', description:'매출 거래처에 대한 영업매출송장 관리 및 기타 매출에 대한 매출송장 입력과 세금계산서 발행 처리에 대한 프로세스', questions:'- 현재 발생중인 매출 유형(분개)을 설명해주세요.\n- 현재 발생중인 비영업관련 매출 유형(분개)을 설명해주세요.\n  (예시: 용역매출, 부선료매각 등)\n- 매출할인, 에누리의 존재 여부\n- 현재 발생되는 통화 종류를 알려주세요.\n- 결제 방법 및 결제시기(국내/해외)\n  방법(Payment method): 어음, 현금 등\n  조건(Payment terms): 30일, 60일, 90일, 120일 등\n- 매출채권 발생 후 변경 사항 발생 시 그 처리 기준 및 절차에 대하여 설명해주세요.\n- 월별 전자세금계산서 처리 대상 고객 및 건수(정발행 / 역발행 구분)\n- 수출부대비용 정산\n  수출부대비용별 처리부서(통관, 운임, 관세)\n  수출부대비용의 종류\n- 고정자산 매각 처리 프로세스 및 발생 건수를 알려주세요.' },
  { id:'fi-seed-3-2', module:'FI', level1Code:'3', level1Name:'채권관리', level2Code:'3.2', level2Name:'입금처리', description:'매출 거래처의 계좌 입금 내역을 확인하고 입금 전표를 입력하거나, 어음을 수령하고 매출채권을 대체하여 어음전표를 입력하는 프로세스', questions:'- 입금처리 절차\n  통장관리(가수금 통장), 입금 주체 및 방법\n  가수금 기표 후 처리 절차, 입금 및 반제 처리 주체\n  Partial 입금 여부 등\n- 채권 관리\n  수금관리 방법, 연체 관리 방법 및 대손상각 설정방식 및 계산시기\n- 채권채무 상계처리\n  상계가 되는 업체 존재 여부 및 업체 수\n  상계처리는 프로세스가 어떻게 되는지(월 1회 or 수시 등)\n- 해외매출채권 관련\n  수출 유형(Ex) LC, DA, OA\n  해외매출채권에 대한 수금 조건\n  정책금융 활용여부 Ex) DA할인' },
  { id:'fi-seed-3-3', module:'FI', level1Code:'3', level1Name:'채권관리', level2Code:'3.3', level2Name:'선수금', description:'매출 이전에 선입금 또는 과입금된 경우의 선수금 처리 및 선수금에 대한 반제처리 프로세스', questions:'- 선수금 요청, 처리, 정산에 관한 프로세스\n- 선수금 계좌 관리 여부\n- 발생빈도\n- 선수금 발생시에 세금계산서 발행 case가 있는지 여부' }
];
fiInterviewSeed.push(
  { id:'fi-seed-3-4', module:'FI', level1Code:'3', level1Name:'채권관리', level2Code:'3.4', level2Name:'받을어음', description:'매출 거래처로부터 수령한 받을어음에 대해서 전표를 입력하고 받을어음을 관리하는 프로세스', questions:'- 받을어음 거래에 대하여 설명해주세요.\n- 받을어음 관리 프로세스\n- 만기처리 및 부도처리 프로세스' },
  { id:'fi-seed-4-1', module:'FI', level1Code:'4', level1Name:'채무관리', level2Code:'4.1', level2Name:'송장처리', description:'매입 거래로 발생한 구매물류송장(자동승인) 관리 및 기타 비용관련 거래에 대한 매입송장 입력 프로세스', questions:'- 현재 발생되고 있는 매입 유형(원자재, 상품, 제품, 내역, 외주 등)을 설명해주세요.\n- 외주 거래 발생 여부(Ex: 유상/무상사급)\n- 가지급금 발생여부(출장 등) 및 지급 처리 프로세스' },
  { id:'fi-seed-4-2', module:'FI', level1Code:'4', level1Name:'채무관리', level2Code:'4.2', level2Name:'지급처리', description:'매입 거래처의 매입채무에 대해서 계좌이체, 전자어음 및 현금 등에 의한 지급 처리 프로세스', questions:'- 대금 지급관련 자금실행 프로세스\n  대금지급 절차, 지급시기 관리 일자, 경비 / 외상매입금 통합 지급 여부, 사전 경비 지급현황, 불발지급 존재 여부 및 유형, 법인카드사 지급 프로세스\n- 대금지급(일자일반)\n  지급방법 및 지급조건(분할지급 유무), 지급시 사용통화, 외화 지급 유형 및 처리 프로세스\n- 채권채무 상계처리\n  상계처리의 주체, 절차\n- 가지급 / 가수도금\n  예산 편성(회계단위별, 년간, 분기별 등) 여부, 발생 유형 및 처리/정산 절차\n- 미지급금\n  발생 유형 및 처리 절차\n- 차입금 관리\n  차입 유형 및 관리 현황\n  차입금 처리 프로세스\n- 접대비 처리 프로세스\n- 수입 부대비용 정산\n  발생되는 수입부대비용 종류, 금액 및 건 수\n  정산 프로세스 및 처리 부서\n- 관세\n  발생 프로세스, 환급 프로세스, 수입세금계산서 접수 및 관리 프로세스\n- Rebate 관리\n  Rebate 종류 및 관리 프로세스' },
  { id:'fi-seed-4-3', module:'FI', level1Code:'4', level1Name:'채무관리', level2Code:'4.3', level2Name:'지급어음', description:'매입 거래처에 지급한 지급어음을 입력하고 관리하는 프로세스', questions:'- 지급어음 발행 및 관리 여부\n- 별도 프린터 사용 여부\n- 지급어음 번호관리 프로세스' },
  { id:'fi-seed-4-4', module:'FI', level1Code:'4', level1Name:'채무관리', level2Code:'4.4', level2Name:'선급금', description:'매입 거래처에 선지급한 선급금 관리 프로세스', questions:'- 은행과 업체 관리 방법\n- 선급금 요청, 처리, 정산에 관한 프로세스(결재 및 예산 포함)를 설명해주세요.\n- 선급금 처리 주요 부서(일괄 신청 혹은 부서별)\n- 선급금 발생빈도\n- 선급금 발생시에 세금계산서 발행 case가 있는지 여부' },
  { id:'fi-seed-5-1', module:'FI', level1Code:'5', level1Name:'고정자산', level2Code:'5.1', level2Name:'고정자산 거래', description:'고정자산에 대한 취득, 이동, 매각, 폐기 처리 프로세스를 고정자산 관리 프로세스', questions:'- 고정자산 유형(Class)별 취득 주체 및 프로세스 설명해주세요.\n  (Ex: 토지, 건물, 구축물, 차량운반구, 영업권, 상표권 등)\n  (Ex: 각 부서에서 처리 or 특정부서 전사 공통구매)\n- 현재보유중인 고정자산(유형자산, 무형자산) 건수는 어떻게 되는지요?\n- 국고보조금관련 처리 프로세스 및 분개내역을 설명해주세요.\n- 현재 진행중인 국고보조금 건수는 어떻게 되는지요?\n- 건설중인 자산\n  발생 유형 및 처리 프로세스\n  자산 대체(대체률) 프로세스\n  자산 대체 수행 부서\n- 자본적 지출 발생 유형 및 처리 프로세스\n- 연구개발비 처리 프로세스 및 관리 형태\n- 기타취득 존재 여부(관계사 취득, 무상취득, 증여취득 등)\n- 고정자산 변동\n  자산 변동(이동, 분할, 합산) 발생 빈도 및 처리 주체\n  자산 변동 입력 관리 여부\n- 고정자산 지급(폐기) 처리\n  고정자산 폐기 프로세스 존재 여부\n  고정자산 폐기 주체' },
  { id:'fi-seed-5-2', module:'FI', level1Code:'5', level1Name:'고정자산', level2Code:'5.2', level2Name:'감가상각비', description:'월 감가상각비 계산 및 회계 반영 프로세스를 통한 감가상각비 정기 관리 프로세스', questions:'- 감가상각 방법에 대하여 설명해주세요.\n  기업회계기준별 내용연수 및 상각방법 등의 여부\n  각 자산유형별 내용연수 및 상각방법' },
  { id:'fi-seed-5-3', module:'FI', level1Code:'5', level1Name:'고정자산', level2Code:'5.3', level2Name:'고정자산 보고서', description:'고정자산과 관련된 보고서', questions:'- 고정자산 관련 필요 보고서가 있다면 알려주세요.' }
);
fiInterviewSeed.push(
  { id:'fi-seed-6-1', module:'FI', level1Code:'6', level1Name:'세무', level2Code:'6.1', level2Name:'부가세', description:'전표에 발생된 부가세 정보를 집계/검증하고 신고 처리하는 프로세스', questions:'- 현재 부가세 처리 프로세스(세금코드 구분)를 알려주세요.\n- 수출/수입 부가세 신고 프로세스(조기환급 여부)에 대하여 설명해주세요.\n- 부가세 신고서 종류 및 신고 기간(분기 or 월)\n- 전자세금계산서 시스템 연동 프로세스 여부를 알려주세요.\n- 매입세금계산서 처리 프로세스 및 보관 현황은?\n- 부가세 대사 프로세스 방법을 설명해주세요.\n- 부가세 사업장은 어떻게 관리하고 있나요?\n- 사업자등록번호 및 사업자등록증 사본 파일로 첨부해 주세요.' },
  { id:'fi-seed-6-2', module:'FI', level1Code:'6', level1Name:'세무', level2Code:'6.2', level2Name:'원천세', description:'전표에 발생된 원천세 정보를 집계/검증하고 신고 처리하는 프로세스', questions:'- 원천세(외부) 전표 입력 및 영수증 발행 종류 및 처리 프로세스를 설명해주세요.\n- 신고작업 프로세스를 설명해주세요.' },
  { id:'fi-seed-6-3', module:'FI', level1Code:'6', level1Name:'세무', level2Code:'6.3', level2Name:'법인세', description:'법인세 신고 납부 프로세스', questions:'- 법인세 신고를 위한 Reporting 자료 여부\n- 출력이 필요한 법인세 신고 양식을 알려주세요.' },
  { id:'fi-seed-7-1', module:'FI', level1Code:'7', level1Name:'결산', level2Code:'7.1', level2Name:'기간마감', description:'회계 마감을 위한 회계 기간 관리', questions:'- 결산 일정을 알려주세요.\n  결산 단위(기간) 및 각 결산 단위(매출, 구매, 생산, 비용 등)별 마감 일정\n  현 결산 기간 및 결산일정 단축에 가장 문제가 되는 항목이 있다면 설명해주세요.' },
  { id:'fi-seed-7-2', module:'FI', level1Code:'7', level1Name:'결산', level2Code:'7.2', level2Name:'계정 마감', description:'마감 단계별 각 Activity 수행 프로세스', questions:'- 계정 마감 및 잔액 확정방법을 알려주세요.\n  월마감 수행 여부\n  월마감 수행 각 단계별 Activity 및 수행 주체\n  년마감 수행 각 단계별 Activity 및 수행 주체\n- 전표 마감은 절차에 대해서 설명해주세요.\n- 마감 및 결산시 타 부문에서 제공 받는 Data나 Report 존재한다면 설명해주세요.\n- 계정별 검토 및 실사방법을 설명해주세요.\n  대상: 재고자산/고정자산 실사, 현금, 유가증권, 어음 등\n  Report: 잔액확인서, 금융기관조회서\n- 선급비용/미지급비용 존재 여부 및 처리 프로세스\n- 선수수익/미수수익\n- 미착 및 미청구 매입채무\n- 외화자산 및 부채 평가 프로세스\n- 감가상각\n- 기타 결산 조정사항에 대하여 알려주세요.' },
  { id:'fi-seed-7-3', module:'FI', level1Code:'7', level1Name:'결산', level2Code:'7.3', level2Name:'결산조정분개', description:'월/연결산을 위한 결산조정 분개 및 Activity 수행 프로세스', questions:'- 결산조정\n  결산조정 항목과 프로세스 및 수행 주체(재무결산, 관리결산)\n- 기간손익 처리\n  선급비용/미지급비용 존재 여부 및 처리 프로세스\n  (선급비용계산방식: 일할계산? 월계산?)\n  선수수익/미수수익 존재 여부 및 처리 프로세스\n- 미착 및 미청구 매입채무\n- 외화자산 및 부채 평가 프로세스\n- 감가상각\n- 기타 결산 조정사항' },
  { id:'fi-seed-7-4', module:'FI', level1Code:'7', level1Name:'결산', level2Code:'7.4', level2Name:'재무제표 작성', description:'- 재무제표 발행\n- 결산명세서 발행\n- 재무상태 변동명세서 발행', questions:'- 재무제표 종류 및 출력 form을 알려주세요.\n- 시스템에서 재무제표 Download 후 후속 작업 프로세스가 존재한다면 설명해주세요.' },
  { id:'fi-seed-7-5', module:'FI', level1Code:'7', level1Name:'결산', level2Code:'7.5', level2Name:'차기이월', description:'연결산 총계정원장 및 보조부 차기 이월 처리 프로세스', questions:'- 연결산 완료 이후 차기이월 프로세스(장부 차기이월을 위한 업무 프로세스 여부)' },
  { id:'fi-seed-8-1', module:'FI', level1Code:'8', level1Name:'자금관리', level2Code:'8.1', level2Name:'자금수지 관리', description:'일/주/월/년 단위 자금 계획에 대한 내역', questions:'- 자금수지 계획 주기는?\n- 자금수지 계획 시 구성되는 항목에 대하여 세부적으로 설명해주세요.' },
  { id:'fi-seed-8-2', module:'FI', level1Code:'8', level1Name:'자금관리', level2Code:'8.2', level2Name:'자금일보 관리', description:'일일 자금일보 프로세스', questions:'- 일일 자금일보 결재 프로세스?\n- 현금/예금 시재 검증 방법에 대하여 설명해주세요.' },
  { id:'fi-seed-9-1', module:'FI', level1Code:'9', level1Name:'기타사항', level2Code:'9.1', level2Name:'기타사항', description:'기타 중요사항\n재경관련 조직도, 인원 및 업무분장', questions:'- 기타 회계업무 중요사항이 있나요?\n- 재무팀(재무회계파트, 관리회계파트, 자금파트, 세무파트)의 인원 및 각 업무분장을 대략 설명해주세요.\n\n- 재무회계파트\n  (Ex)\n  홍길동1: 인건비, 임직원 경비처리\n  홍길동2: 부가세, 원천세 신고\n  홍길동3: 매출채권 관리\n  홍길동4: 매입채무 및 지급처리' }
);
try {
  if (localStorage.getItem(fiInterviewSeedVersionKey) !== '2') {
    fiInterviewSeed.forEach(seed => { const current = interviewCatalog.find(item => item.module === 'FI' && item.level2Code === seed.level2Code); const normalized = normalizeInterviewItem({ ...seed, level1:seed.level1Name, level2:`${seed.level2Code} ${seed.level2Name}` }); if (current) Object.assign(current, normalized, { id:current.id }); else interviewCatalog.push(normalized); });
    localStorage.setItem(fiInterviewSeedVersionKey, '2'); saveInterviewData();
  }
} catch (_) { /* use the in-memory FI seed when browser storage is unavailable */ }

function interviewsView() {
  const entries = currentProjectInterviews();
  const modules = [...interviewModules, ...entries.map(item => item.module).filter(module => module !== 'HCM' && !interviewModules.includes(module))];
  if (!selectedInterviewModule || !modules.includes(selectedInterviewModule)) {
    const cards = modules.map(module => { const count = entries.filter(item => item.module === module).length; return `<button class="interview-module-card" data-interview-module="${escapeHtml(module)}" type="button"><span>AS-IS INTERVIEW</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabel(module))} · ${count}개 항목</small><b>항목 보기 →</b></button>`; }).join('');
    return `${heading('현업 인터뷰','분석할 SAP 모듈을 선택하면 프로젝트별 As-Is 업무현황 분석 항목을 확인하고 수정할 수 있습니다.','MODULE SELECT')}<section class="interview-module-grid">${cards || '<p class="empty-import">등록된 현업 인터뷰 모듈이 없습니다.</p>'}</section>`;
  }
  const moduleEntries = entries.filter(item => item.module === selectedInterviewModule);
  const rows = moduleEntries.length ? moduleEntries.map(item => `<tr><td><input class="interview-cell-input" data-interview-field="level1Code" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level1Code || '')}" aria-label="1레벨 코드" /></td><td><input class="interview-cell-input" data-interview-field="level1Name" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level1Name || '')}" aria-label="1레벨 내역" /></td><td><input class="interview-cell-input" data-interview-field="level2Code" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level2Code || '')}" aria-label="2레벨 코드" /></td><td><input class="interview-cell-input" data-interview-field="level2Name" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.level2Name || '')}" aria-label="2레벨 내역" /></td><td><textarea class="interview-cell-input interview-textarea" data-interview-field="description" data-interview-id="${escapeHtml(item.id)}" aria-label="프로세스 설명">${escapeHtml(item.description || '')}</textarea></td><td><textarea class="interview-cell-input interview-textarea" data-interview-field="questions" data-interview-id="${escapeHtml(item.id)}" aria-label="프로세스 질의">${escapeHtml(item.questions || '')}</textarea></td><td><input class="interview-cell-input" data-interview-field="interviewer" data-interview-id="${escapeHtml(item.id)}" value="${escapeHtml(item.interviewer || '')}" aria-label="담당자" /></td><td><select class="interview-cell-input" data-interview-field="status" data-interview-id="${escapeHtml(item.id)}" aria-label="상태"><option ${item.status === '예정' ? 'selected' : ''}>예정</option><option ${item.status === '일정 협의' ? 'selected' : ''}>일정 협의</option><option ${item.status === '진행 중' ? 'selected' : ''}>진행 중</option><option ${item.status === '완료' ? 'selected' : ''}>완료</option></select></td><td><button class="row-action muted-action" data-project-interview-remove="${escapeHtml(item.id)}" type="button">삭제</button></td></tr>`).join('') : '<tr><td class="empty-table" colspan="9">등록된 인터뷰 항목이 없습니다.</td></tr>';
  return `${heading(`${selectedInterviewModule} As-Is 업무현황 분석서`,'레벨 코드와 내역을 분리해 업무 프로세스를 계층적으로 관리합니다.','AS-IS INTERVIEW')}<section class="module-detail-nav"><button class="module-back-button" id="back-to-interview-modules" type="button"><i>←</i><span><small>MODULE LIST</small><b>모듈 선택으로 돌아가기</b></span></button><div class="module-detail-context"><span>SELECTED MODULE</span><strong>${escapeHtml(selectedInterviewModule)}</strong><small>${escapeHtml(interviewModuleLabel(selectedInterviewModule))} · ${moduleEntries.length}개 항목</small></div><button class="new-button" id="toggle-interview-add" type="button">+ 항목 추가</button></section><form class="master-add-panel is-hidden" id="project-interview-add-form"><h2>${escapeHtml(selectedInterviewModule)} 인터뷰 항목 추가</h2><div class="interview-hierarchy-form"><input name="level1Code" placeholder="1레벨 코드 * (예: 1)" required maxlength="20" /><input name="level1Name" placeholder="1레벨 내역 * (예: 기준정보)" required maxlength="40" /><input name="level2Code" placeholder="2레벨 코드 * (예: 1.1)" required maxlength="20" /><input name="level2Name" placeholder="2레벨 내역 * (예: 영업일반)" required maxlength="100" /><input name="interviewer" placeholder="담당자" maxlength="40" /><select name="status"><option>예정</option><option>일정 협의</option><option>진행 중</option><option>완료</option></select></div><textarea class="interview-add-textarea" name="description" placeholder="프로세스 설명"></textarea><textarea class="interview-add-textarea" name="questions" placeholder="프로세스 질의 (줄바꿈으로 여러 질문 입력)"></textarea><div class="form-actions"><button class="button-secondary" id="cancel-interview-add" type="button">취소</button><button class="create-project-button" type="submit">항목 추가</button></div></form><div class="data-table project-interview-table"><table><thead><tr><th>1레벨 코드</th><th>1레벨 내역</th><th>2레벨 코드</th><th>2레벨 내역</th><th>프로세스 설명</th><th>프로세스 질의</th><th>담당자</th><th>상태</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function bindInterviewsView() {
  document.querySelectorAll('[data-interview-module]').forEach(button => button.addEventListener('click', () => { selectedInterviewModule = button.dataset.interviewModule; render('interviews'); }));
  document.querySelector('#back-to-interview-modules')?.addEventListener('click', () => { selectedInterviewModule = null; render('interviews'); });
  const form = document.querySelector('#project-interview-add-form');
  document.querySelector('#toggle-interview-add')?.addEventListener('click', () => form.classList.remove('is-hidden'));
  document.querySelector('#cancel-interview-add')?.addEventListener('click', () => { form.reset(); form.classList.add('is-hidden'); });
  form?.addEventListener('submit', event => { event.preventDefault(); const values = new FormData(form); const level1Code = String(values.get('level1Code') || '').trim(); const level1Name = String(values.get('level1Name') || '').trim(); const level2Code = String(values.get('level2Code') || '').trim(); const level2Name = String(values.get('level2Name') || '').trim(); if (!level1Code || !level1Name || !level2Code || !level2Name) { notice('각 레벨의 코드와 내역을 입력해 주세요.'); return; } currentProjectInterviews().push({ id:`project-interview-${Date.now()}`, templateId:'', module:selectedInterviewModule, level1Code, level1Name, level2Code, level2Name, level1:level1Name, level2:`${level2Code} ${level2Name}`, description:String(values.get('description') || '').trim(), questions:String(values.get('questions') || '').trim(), interviewer:String(values.get('interviewer') || '').trim(), scheduledDate:'', status:values.get('status'), note:'' }); saveInterviewData(); render('interviews'); notice('프로젝트 인터뷰 항목을 추가했습니다.'); });
  document.querySelectorAll('[data-project-interview-remove]').forEach(button => button.addEventListener('click', () => { projectInterviews[selectedProjectId] = currentProjectInterviews().filter(item => item.id !== button.dataset.projectInterviewRemove); saveInterviewData(); render('interviews'); notice('인터뷰 항목을 삭제했습니다.'); }));
  document.querySelectorAll('[data-interview-field]').forEach(field => field.addEventListener('change', () => { const item = currentProjectInterviews().find(entry => entry.id === field.dataset.interviewId); if (!item) return; item[field.dataset.interviewField] = field.value; if (field.dataset.interviewField === 'level1Name') item.level1 = field.value; if (field.dataset.interviewField === 'level2Code' || field.dataset.interviewField === 'level2Name') item.level2 = `${item.level2Code || ''} ${item.level2Name || ''}`.trim(); saveInterviewData(); notice('프로젝트 인터뷰 항목을 저장했습니다.'); }));
}
function adminInterviewView() {
  const modules = [...interviewModules];
  if (!selectedAdminInterviewModule || !modules.includes(selectedAdminInterviewModule)) {
    const cards = modules.map(module => { const count = interviewCatalog.filter(item => item.module === module).length; return `<button class="interview-module-card" data-admin-interview-module="${escapeHtml(module)}" type="button"><span>INTERVIEW MASTER</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabel(module))} · ${count}개 템플릿</small><b>항목 관리 →</b></button>`; }).join('');
    return `<div class="admin-page-heading"><p class="eyebrow">INTERVIEW MASTER</p><h1>현업 인터뷰 항목 관리</h1><p>모듈과 레벨별 코드·내역을 기준으로 As-Is 분석 템플릿을 관리합니다.</p></div><section class="master-add-panel interview-module-create"><h2>새 모듈 추가</h2><form id="interview-module-add-form"><input name="module" placeholder="모듈 코드 * (예: QM)" required maxlength="20" /><button class="create-project-button" type="submit">모듈 추가</button></form></section><section class="interview-module-grid">${cards || '<p class="empty-import">등록된 현업 인터뷰 모듈이 없습니다.</p>'}</section>`;
  }
  const module = selectedAdminInterviewModule; const entries = interviewCatalog.filter(item => item.module === module);
  const input = (field, value, label) => `<input class="master-wbs-input" data-master-interview-field="${field}" value="${escapeHtml(value || '')}" aria-label="${label}" />`;
  const rows = entries.map(item => { const editing = item.id === editingInterviewTemplateId; const fields = editing ? `<td>${input('level1Code', item.level1Code, '1레벨 코드')}</td><td>${input('level1Name', item.level1Name, '1레벨 내역')}</td><td>${input('level2Code', item.level2Code, '2레벨 코드')}</td><td>${input('level2Name', item.level2Name, '2레벨 내역')}</td><td>${input('description', item.description, '프로세스 설명')}</td><td>${input('questions', item.questions, '프로세스 질의')}<input type="hidden" data-master-interview-field="module" value="${escapeHtml(module)}" /></td>` : `<td>${escapeHtml(item.level1Code)}</td><td>${escapeHtml(item.level1Name)}</td><td>${escapeHtml(item.level2Code)}</td><td class="table-title">${escapeHtml(item.level2Name)}</td><td>${escapeHtml(item.description)}</td><td>${escapeHtml(item.questions).replaceAll('\n', '<br />')}</td>`; const actions = editing ? `<button class="row-action" data-master-interview-save="${escapeHtml(item.id)}" type="button">저장</button><button class="row-action muted-action" data-master-interview-cancel type="button">취소</button>` : `<button class="row-action" data-master-interview-edit="${escapeHtml(item.id)}" type="button">수정</button><button class="row-action muted-action" data-master-interview-remove="${escapeHtml(item.id)}" type="button">삭제</button>`; return `<tr>${fields}<td class="master-wbs-actions">${actions}</td></tr>`; }).join('') || '<tr><td class="empty-table" colspan="7">등록된 인터뷰 템플릿이 없습니다.</td></tr>';
  return `<div class="admin-page-heading"><p class="eyebrow">INTERVIEW MASTER · ${escapeHtml(module)}</p><h1>${escapeHtml(module)} 현업 인터뷰 항목</h1><p>레벨 코드와 내역을 별도로 관리하며, 새 프로젝트에 자동 복사됩니다.</p></div><section class="module-detail-nav"><button class="module-back-button" id="back-to-admin-interview-modules" type="button"><i>←</i><span><small>INTERVIEW MODULES</small><b>모듈 선택으로 돌아가기</b></span></button><div class="module-detail-context"><span>SELECTED MODULE</span><strong>${escapeHtml(module)}</strong><small>${escapeHtml(interviewModuleLabel(module))} · ${entries.length}개 템플릿</small></div><button class="button-secondary delete-module-button" id="delete-admin-interview-module" type="button">${escapeHtml(module)} 모듈 삭제</button></section><section class="master-add-panel"><h2>${escapeHtml(module)} 인터뷰 항목 추가</h2><form id="master-interview-form" class="interview-hierarchy-form"><input name="level1Code" placeholder="1레벨 코드 * (예: 1)" required maxlength="20" /><input name="level1Name" placeholder="1레벨 내역 * (예: 기준정보)" required maxlength="40" /><input name="level2Code" placeholder="2레벨 코드 * (예: 1.1)" required maxlength="20" /><input name="level2Name" placeholder="2레벨 내역 * (예: 영업일반)" required maxlength="100" /><input name="description" placeholder="프로세스 설명" maxlength="300" /><input name="questions" placeholder="프로세스 질의" maxlength="800" /><button class="create-project-button" type="submit">항목 추가</button></form></section><div class="wbs-master-toolbar"><span>총 ${entries.length}개 템플릿</span></div><div class="data-table master-interview-table"><table><thead><tr><th>1레벨 코드</th><th>1레벨 내역</th><th>2레벨 코드</th><th>2레벨 내역</th><th>프로세스 설명</th><th>프로세스 질의</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function bindMasterInterviewEditing(table) {
  table.addEventListener('click', event => { const edit = event.target.closest('[data-master-interview-edit]'); const cancel = event.target.closest('[data-master-interview-cancel]'); const save = event.target.closest('[data-master-interview-save]'); const remove = event.target.closest('[data-master-interview-remove]'); if (edit) { editingInterviewTemplateId = edit.dataset.masterInterviewEdit; renderAdmin('interview-master'); return; } if (cancel) { editingInterviewTemplateId = null; renderAdmin('interview-master'); return; } if (remove) { interviewCatalog = interviewCatalog.filter(item => item.id !== remove.dataset.masterInterviewRemove); saveInterviewData(); renderAdmin('interview-master'); return; } if (!save) return; const item = interviewCatalog.find(entry => entry.id === save.dataset.masterInterviewSave); const row = save.closest('tr'); const value = field => row.querySelector(`[data-master-interview-field="${field}"]`)?.value.trim() || ''; const level1Code = value('level1Code'); const level1Name = value('level1Name'); const level2Code = value('level2Code'); const level2Name = value('level2Name'); if (!level1Code || !level1Name || !level2Code || !level2Name) { notice('각 레벨의 코드와 내역을 입력해 주세요.'); return; } Object.assign(item, { module:value('module'), level1Code, level1Name, level2Code, level2Name, level1:level1Name, level2:`${level2Code} ${level2Name}`, description:value('description'), questions:value('questions') }); editingInterviewTemplateId = null; saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 수정했습니다.'); });
}

function applyInterviewLevelLabels(root = document) {
  const labels = { '1레벨 코드':'L1', '1레벨 내역':'L1 내역', '2레벨 코드':'L2', '2레벨 내역':'L2 내역' };
  root.querySelectorAll('th').forEach(header => { const label = header.textContent.trim(); if (labels[label]) header.textContent = labels[label]; });
  root.querySelectorAll('p').forEach(note => { if (note.textContent.trim().startsWith('레벨 코드와 내역을')) note.remove(); });
  const placeholders = { level1Code:'L1 * (예: 1)', level1Name:'L1 내역 * (예: 기준정보)', level2Code:'L2 * (예: 1.1)', level2Name:'L2 내역 * (예: 영업일반)' };
  Object.entries(placeholders).forEach(([name, placeholder]) => root.querySelectorAll(`[name="${name}"]`).forEach(input => { input.placeholder = placeholder; }));
}
let selectedInterviewTemplateIds = new Set();
function enhanceInterviewTemplateSelection() {
  const table = adminViewRoot.querySelector('.master-interview-table table');
  if (!table || table.dataset.selectionEnabled === 'true') return;
  table.dataset.selectionEnabled = 'true'; table.classList.add('is-selectable');
  const headerRow = table.tHead?.rows[0];
  if (headerRow) { const header = document.createElement('th'); header.innerHTML = '<input id="select-all-interview-templates" type="checkbox" aria-label="전체 선택" />'; headerRow.prepend(header); }
  table.tBodies[0]?.rows && [...table.tBodies[0].rows].forEach(row => {
    const action = row.querySelector('[data-master-interview-edit],[data-master-interview-save],[data-master-interview-remove]'); const id = action?.dataset.masterInterviewEdit || action?.dataset.masterInterviewSave || action?.dataset.masterInterviewRemove;
    if (!id) return;
    const cell = document.createElement('td'); cell.innerHTML = `<input data-select-interview-template="${escapeHtml(id)}" type="checkbox" aria-label="템플릿 선택" ${selectedInterviewTemplateIds.has(id) ? 'checked' : ''} />`; row.prepend(cell);
  });
  const toolbar = adminViewRoot.querySelector('.wbs-master-toolbar');
  if (toolbar && !toolbar.querySelector('#delete-selected-interview-templates')) { const button = document.createElement('button'); button.className = 'button-secondary'; button.id = 'delete-selected-interview-templates'; button.type = 'button'; button.textContent = '선택 삭제'; toolbar.insertBefore(button, toolbar.querySelector('.interview-table-actions')); }
}
function enhanceInterviewTemplateTable() {
  const form = adminViewRoot.querySelector('#master-interview-form');
  if (!form || !form.querySelector('[name="level1Code"]')) return;
  form.closest('.master-add-panel')?.classList.add('is-hidden');
  const toolbar = adminViewRoot.querySelector('.wbs-master-toolbar');
  if (!toolbar || toolbar.querySelector('.interview-table-actions')) return;
  const actions = document.createElement('div'); actions.className = 'interview-table-actions';
  const exportButton = document.createElement('button'); exportButton.className = 'table-icon-button download-template-button'; exportButton.id = 'download-interview-catalog'; exportButton.type = 'button'; exportButton.title = 'Excel 다운로드'; exportButton.setAttribute('aria-label', 'Excel 다운로드'); exportButton.innerHTML = '<span>⇩</span><b>Excel 다운로드</b>';
  const download = document.createElement('button'); download.className = 'table-icon-button download-template-button'; download.id = 'download-interview-template'; download.type = 'button'; download.title = 'Excel 템플릿 다운로드'; download.setAttribute('aria-label', 'Excel 템플릿 다운로드'); download.innerHTML = '<span>⇩</span><b>템플릿 다운로드</b>';
  const upload = document.createElement('label'); upload.className = 'table-icon-button upload-template-button'; upload.title = 'Excel 업로드'; upload.setAttribute('aria-label', 'Excel 업로드'); upload.innerHTML = '<span>⇧</span><b>Excel 업로드</b><input id="interview-template-import" type="file" accept=".xlsx,.xls,.csv" hidden />';
  const add = document.createElement('button'); add.className = 'table-icon-button add-template-button'; add.id = 'add-interview-template-row'; add.type = 'button'; add.title = '항목 추가'; add.setAttribute('aria-label', '항목 추가'); add.textContent = '+';
  actions.append(exportButton, download, upload, add); toolbar.append(actions);
}
function downloadInterviewCatalog() {
  if (!window.XLSX) { notice('Excel 처리 도구를 불러오지 못했습니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
  const headers = ['L1', 'L1 내역', 'L2', 'L2 내역', '프로세스 설명', '프로세스 질의'];
  const rows = interviewCatalog.filter(item => item.module === selectedAdminInterviewModule && !item.isDraft).map(item => [item.level1Code || '', item.level1Name || '', item.level2Code || '', item.level2Name || '', item.description || '', item.questions || '']);
  const sheet = window.XLSX.utils.aoa_to_sheet([headers, ...rows]); sheet['!cols'] = [{ wch:14 }, { wch:20 }, { wch:14 }, { wch:28 }, { wch:42 }, { wch:56 }];
  const workbook = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(workbook, sheet, '인터뷰 항목');
  const file = new Blob([window.XLSX.write(workbook, { bookType:'xlsx', type:'array' })], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const url = URL.createObjectURL(file); const link = document.createElement('a');
  link.href = url; link.download = `${selectedAdminInterviewModule || 'SAP'}_인터뷰_항목.xlsx`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function downloadInterviewTemplate() {
  if (!window.XLSX) { notice('Excel 처리 도구를 불러오지 못했습니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
  const headers = ['L1', 'L1 내역', 'L2', 'L2 내역', '프로세스 설명', '프로세스 질의'];
  const sheet = window.XLSX.utils.aoa_to_sheet([headers]); sheet['!cols'] = [{ wch:14 }, { wch:22 }, { wch:14 }, { wch:28 }, { wch:42 }, { wch:56 }];
  const workbook = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(workbook, sheet, '인터뷰 항목');
  const file = new Blob([window.XLSX.write(workbook, { bookType:'xlsx', type:'array' })], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const url = URL.createObjectURL(file); const link = document.createElement('a');
  link.href = url; link.download = `${selectedAdminInterviewModule || 'SAP'}_인터뷰_템플릿.xlsx`; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function importInterviewTemplates(file) {
  if (!window.XLSX) { notice('Excel 처리 도구를 불러오지 못했습니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const workbook = window.XLSX.read(reader.result, { type:'array' }); const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(sheet, { header:1, defval:'', raw:false }); const headers = (rows[0] || []).map(value => String(value).trim());
      const column = names => names.map(name => headers.indexOf(name)).find(index => index >= 0);
      const level1CodeColumn = column(['L1', '1레벨 코드', '레벨1 코드', 'Level 1 Code']); const level1NameColumn = column(['L1 내역', '1레벨', '1레벨 내역', '레벨1 내역', 'Level 1 Name']); const level2CodeColumn = column(['L2', '2레벨 코드', '레벨2 코드', 'Level 2 Code']); const level2NameColumn = column(['L2 내역', '2레벨', '2레벨 내역', '레벨2 내역', 'Level 2 Name']);
      const descriptionColumn = column(['프로세스 설명', '설명', 'Description']); const questionsColumn = column(['프로세스 질의', '질의', 'Questions']);
      if ([level1CodeColumn, level1NameColumn, level2CodeColumn, level2NameColumn].some(index => index === undefined)) { notice('Excel 첫 행에 L1, L1 내역, L2, L2 내역 헤더를 넣어 주세요.'); return; }
      const items = rows.slice(1).map(row => ({ level1Code:String(row[level1CodeColumn] || '').trim(), level1Name:String(row[level1NameColumn] || '').trim(), level2Code:String(row[level2CodeColumn] || '').trim(), level2Name:String(row[level2NameColumn] || '').trim(), description:descriptionColumn === undefined ? '' : String(row[descriptionColumn] || '').trim(), questions:questionsColumn === undefined ? '' : String(row[questionsColumn] || '').trim() })).filter(item => item.level1Code || item.level1Name || item.level2Code || item.level2Name);
      const validItems = items.filter(item => item.level1Code && item.level1Name && item.level2Code && item.level2Name).map(item => ({ id:`interview-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, module:selectedAdminInterviewModule, ...item, level1:item.level1Name, level2:`${item.level2Code} ${item.level2Name}`, owner:'' }));
      if (!validItems.length) { notice('등록할 완전한 행이 없습니다. 필수 레벨 코드와 내역을 확인해 주세요.'); return; }
      interviewCatalog.push(...validItems); saveInterviewData(); renderAdmin('interview-master'); notice(`${validItems.length}개 인터뷰 템플릿을 Excel에서 등록했습니다.`);
    } catch (_) { notice('Excel 파일을 읽지 못했습니다. 파일 형식과 첫 번째 시트를 확인해 주세요.'); }
  };
  reader.readAsArrayBuffer(file);
}
function addInterviewModuleNameFields() {
  const addForm = adminViewRoot.querySelector('#interview-module-add-form');
  if (addForm && !addForm.elements.namedItem('moduleName')) {
    const input = document.createElement('input');
    input.name = 'moduleName'; input.placeholder = '한글 내역 * (예: 품질관리)'; input.setAttribute('aria-label', '모듈 한글 내역 필수'); input.maxLength = 60; input.required = true;
    addForm.insertBefore(input, addForm.querySelector('button[type="submit"]'));
  }

}

const interviewModuleNameObserver = new MutationObserver(() => { addInterviewModuleNameFields(); enhanceInterviewTemplateTable(); enhanceInterviewTemplateSelection(); applyInterviewLevelLabels(adminViewRoot); });
interviewModuleNameObserver.observe(adminViewRoot, { childList:true, subtree:true });
addInterviewModuleNameFields();
enhanceInterviewTemplateTable();
enhanceInterviewTemplateSelection();
applyInterviewLevelLabels(adminViewRoot);
const interviewWorkspaceLabelObserver = new MutationObserver(() => applyInterviewLevelLabels(viewRoot));
interviewWorkspaceLabelObserver.observe(viewRoot, { childList:true, subtree:true });
adminViewRoot.addEventListener('submit', event => {
  const form = event.target.closest('#interview-module-add-form');
  if (!form) return;
  event.preventDefault(); event.stopImmediatePropagation();
  const values = new FormData(form); const module = String(values.get('module') || '').trim().toUpperCase(); const moduleName = String(values.get('moduleName') || '').trim();
  if (!/^[A-Z][A-Z0-9_-]{0,19}$/.test(module)) { notice('모듈 코드는 영문 대문자, 숫자, 하이픈(-), 밑줄(_)만 사용할 수 있습니다.'); return; }
  if (!moduleName) { notice('모듈 한글 내역을 입력해 주세요.'); return; }
  if (interviewModules.includes(module)) { notice(`${module} 모듈은 이미 등록되어 있습니다.`); return; }
  interviewModules.push(module); interviewModuleNames[module] = moduleName; interviewModuleLabels[module] = `${module} · ${moduleName}`;
  saveInterviewData(); selectedAdminInterviewModule = module; renderAdmin('interview-master'); notice(`${module} 모듈을 추가했습니다.`);
}, true);
adminViewRoot.addEventListener('submit', event => {
  const form = event.target.closest('#master-interview-form');
  if (!form || !form.querySelector('[name="level1Code"]')) return;
  event.preventDefault(); event.stopImmediatePropagation();
  const values = new FormData(form); const level1Code = String(values.get('level1Code') || '').trim(); const level1Name = String(values.get('level1Name') || '').trim(); const level2Code = String(values.get('level2Code') || '').trim(); const level2Name = String(values.get('level2Name') || '').trim();
  if (!level1Code || !level1Name || !level2Code || !level2Name) { notice('각 레벨의 코드와 내역을 입력해 주세요.'); return; }
  interviewCatalog.push({ id:`interview-${Date.now()}`, module:selectedAdminInterviewModule, level1Code, level1Name, level2Code, level2Name, level1:level1Name, level2:`${level2Code} ${level2Name}`, description:String(values.get('description') || '').trim(), questions:String(values.get('questions') || '').trim(), owner:'' });
  saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 추가했습니다.');
}, true);
adminViewRoot.addEventListener('submit', event => {
  const form = event.target.closest('#interview-module-name-form');
  if (!form) return;
  event.preventDefault();
  const moduleName = String(new FormData(form).get('moduleName') || '').trim();
  if (!moduleName) { notice('모듈 한글 내역을 입력해 주세요.'); return; }
  interviewModuleNames[selectedAdminInterviewModule] = moduleName;
  interviewModuleLabels[selectedAdminInterviewModule] = `${selectedAdminInterviewModule} · ${moduleName}`;
  saveInterviewData(); renderAdmin('interview-master'); notice('모듈 한글 내역을 저장했습니다.');
});
adminViewRoot.addEventListener('click', event => {
  const remove = event.target.closest('#delete-selected-interview-templates');
  if (!remove) return;
  const ids = new Set([...selectedInterviewTemplateIds].filter(id => interviewCatalog.some(item => item.id === id)));
  if (!ids.size) { notice('삭제할 템플릿을 선택해 주세요.'); return; }
  if (!window.confirm(`선택한 인터뷰 템플릿 ${ids.size}개를 삭제할까요?`)) return;
  interviewCatalog = interviewCatalog.filter(item => !ids.has(item.id)); selectedInterviewTemplateIds.clear(); editingInterviewTemplateId = null; saveInterviewData(); renderAdmin('interview-master'); notice(`${ids.size}개 인터뷰 템플릿을 삭제했습니다.`);
});
adminViewRoot.addEventListener('change', event => {
  const selectAll = event.target.closest('#select-all-interview-templates'); const choice = event.target.closest('[data-select-interview-template]');
  if (selectAll) { adminViewRoot.querySelectorAll('[data-select-interview-template]').forEach(input => { input.checked = selectAll.checked; if (selectAll.checked) selectedInterviewTemplateIds.add(input.dataset.selectInterviewTemplate); else selectedInterviewTemplateIds.delete(input.dataset.selectInterviewTemplate); }); return; }
  if (!choice) return;
  if (choice.checked) selectedInterviewTemplateIds.add(choice.dataset.selectInterviewTemplate); else selectedInterviewTemplateIds.delete(choice.dataset.selectInterviewTemplate);
  const all = [...adminViewRoot.querySelectorAll('[data-select-interview-template]')]; const checkbox = adminViewRoot.querySelector('#select-all-interview-templates'); if (checkbox) checkbox.checked = all.length > 0 && all.every(input => input.checked);
});
adminViewRoot.addEventListener('click', event => {
  const exportButton = event.target.closest('#download-interview-catalog');
  if (!exportButton) return;
  downloadInterviewCatalog();
});
adminViewRoot.addEventListener('click', event => {
  const download = event.target.closest('#download-interview-template');
  if (!download) return;
  downloadInterviewTemplate();
});
adminViewRoot.addEventListener('click', event => {
  const add = event.target.closest('#add-interview-template-row');
  if (!add) return;
  const id = `interview-draft-${Date.now()}`;
  interviewCatalog.push({ id, module:selectedAdminInterviewModule, level1Code:'', level1Name:'', level2Code:'', level2Name:'', level1:'', level2:'', description:'', questions:'', owner:'', isDraft:true });
  editingInterviewTemplateId = id; renderAdmin('interview-master');
});
adminViewRoot.addEventListener('change', event => {
  const input = event.target.closest('#interview-template-import');
  const file = input?.files?.[0];
  if (!file) return;
  importInterviewTemplates(file); input.value = '';
});
adminViewRoot.addEventListener('click', event => {
  const save = event.target.closest('[data-master-interview-save]'); const cancel = event.target.closest('[data-master-interview-cancel]');
  if (!save && !cancel) return;
  event.preventDefault(); event.stopImmediatePropagation();
  const row = (save || cancel).closest('tr'); const id = row.querySelector('[data-master-interview-save]')?.dataset.masterInterviewSave; const item = interviewCatalog.find(entry => entry.id === id);
  if (!item) return;
  if (cancel) { if (item.isDraft) interviewCatalog = interviewCatalog.filter(entry => entry.id !== id); editingInterviewTemplateId = null; renderAdmin('interview-master'); return; }
  const value = field => row.querySelector(`[data-master-interview-field="${field}"]`)?.value.trim() || ''; const level1Code = value('level1Code'); const level1Name = value('level1Name'); const level2Code = value('level2Code'); const level2Name = value('level2Name');
  if (!level1Code || !level1Name || !level2Code || !level2Name) { notice('각 레벨의 코드와 내역을 입력해 주세요.'); return; }
  Object.assign(item, { module:value('module'), level1Code, level1Name, level2Code, level2Name, level1:level1Name, level2:`${level2Code} ${level2Name}`, description:value('description'), questions:value('questions') }); delete item.isDraft;
  editingInterviewTemplateId = null; saveInterviewData(); renderAdmin('interview-master'); notice('현업 인터뷰 템플릿을 저장했습니다.');
}, true);

function bindMasterWbsEditing(table) {
  if (table.dataset.masterEditBound === 'true') return;
  table.dataset.masterEditBound = 'true';
  table.addEventListener('click', event => {
    const edit = event.target.closest('[data-master-wbs-edit]');
    const cancel = event.target.closest('[data-master-wbs-cancel]');
    const save = event.target.closest('[data-master-wbs-save]');
    if (edit) { editingMasterWbsId = edit.dataset.masterWbsEdit; renderAdmin('wbs-master'); return; }
    if (cancel) { editingMasterWbsId = null; renderAdmin('wbs-master'); return; }
    if (!save) return;
    const item = wbsCatalog.find(entry => entry.id === save.dataset.masterWbsSave);
    const row = save.closest('tr');
    const value = field => row.querySelector(`[data-master-wbs-field="${field}"]`)?.value.trim() || '';
    const code = normalizeWbsCode(value('code')); const name = value('name');
    if (!code) { notice('WBS ID는 숫자와 점(.)만 사용해 입력해 주세요.'); return; }
    if (!name) { notice('WBS 업무명은 필수 입력 항목입니다.'); return; }
    if (wbsCatalog.some(entry => entry.id !== item.id && normalizeWbsCode(entry.code) === code)) { notice(`WBS ID ${code}는 이미 등록되어 있습니다.`); return; }
    Object.assign(item, { code, level:code.split('.').length, name, module:value('module'), description:value('description') });
    editingMasterWbsId = null; saveWbsData(); renderAdmin('wbs-master'); notice('WBS 항목을 수정했습니다.');
  });
}
function addWbsColumnResizers(table) {
  if (table.dataset.resizable === 'true') return;
  table.dataset.resizable = 'true'; table.style.tableLayout = 'fixed';
  [...table.tHead.rows[0].cells].forEach(header => {
    const handle = document.createElement('i'); handle.className = 'column-resizer'; handle.setAttribute('aria-hidden', 'true'); header.append(handle);
    handle.addEventListener('pointerdown', event => {
      event.preventDefault(); const startX = event.clientX; const startWidth = header.getBoundingClientRect().width; const tableWidth = table.getBoundingClientRect().width;
      const move = moveEvent => { const delta = moveEvent.clientX - startX; header.style.width = `${Math.max(58, startWidth + delta)}px`; table.style.width = `${Math.max(760, tableWidth + delta)}px`; };
      const end = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end);
    });
  });
}
function downloadWbsTemplate() {
  if (!window.XLSX) { notice('Excel 처리 도구를 불러오지 못했습니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
  const headers = ['WBS ID', '업무명', '모듈', '담당자', '산출물']; const sheet = window.XLSX.utils.aoa_to_sheet([headers]); sheet['!cols'] = [{ wch:16 }, { wch:32 }, { wch:14 }, { wch:18 }, { wch:36 }];
  const workbook = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(workbook, sheet, 'WBS 항목'); const file = new Blob([window.XLSX.write(workbook, { bookType:'xlsx', type:'array' })], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); const url = URL.createObjectURL(file); const link = document.createElement('a');
  link.href = url; link.download = 'WBS_업로드_템플릿.xlsx'; document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
function importWbsCatalog(file) {
  if (!window.XLSX) { notice('Excel 처리 도구를 불러오지 못했습니다. 인터넷 연결 후 다시 시도해 주세요.'); return; }
  const reader = new FileReader(); reader.onload = () => {
    try {
      const workbook = window.XLSX.read(reader.result, { type:'array' }); const sheet = workbook.Sheets[workbook.SheetNames[0]]; const rows = window.XLSX.utils.sheet_to_json(sheet, { header:1, defval:'', raw:false }); const headers = (rows[0] || []).map(value => String(value).trim()); const column = names => names.map(name => headers.indexOf(name)).find(index => index >= 0); const codeColumn = column(['WBS ID', 'WBSID', '코드']); const nameColumn = column(['업무명', 'WBS 업무명', '업무 이름']); const moduleColumn = column(['모듈', 'Module']); const ownerColumn = column(['담당자', 'Owner']); const descriptionColumn = column(['산출물', '설명', 'Description']);
      if (codeColumn === undefined || nameColumn === undefined) { notice('Excel 첫 행에 WBS ID와 업무명 헤더를 넣어 주세요.'); return; }
      const existingCodes = new Set(wbsCatalog.map(item => normalizeWbsCode(item.code))); const additions = []; rows.slice(1).forEach(row => { const code = normalizeWbsCode(row[codeColumn]); const name = String(row[nameColumn] || '').trim(); if (!code || !name || existingCodes.has(code)) return; existingCodes.add(code); additions.push({ id:`wbs-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, code, level:code.split('.').length, name, module:moduleColumn === undefined ? '' : String(row[moduleColumn] || '').trim(), owner:ownerColumn === undefined ? '' : String(row[ownerColumn] || '').trim(), description:descriptionColumn === undefined ? '' : String(row[descriptionColumn] || '').trim() }); });
      if (!additions.length) { notice('등록할 WBS 항목이 없습니다. 필수값과 중복 WBS ID를 확인해 주세요.'); return; }
      wbsCatalog.push(...additions); saveWbsData(); renderAdmin('wbs-master'); notice(`${additions.length}개 WBS 항목을 Excel에서 등록했습니다.`);
    } catch (_) { notice('Excel 파일을 읽지 못했습니다. 파일 형식과 첫 번째 시트를 확인해 주세요.'); }
  }; reader.readAsArrayBuffer(file);
}
function enhanceWbsExcelActions() {
  if (currentAdminView !== 'wbs-master') return; const actions = adminViewRoot.querySelector('.wbs-master-actions'); if (!actions || actions.querySelector('#download-wbs-template')) return;
  const template = document.createElement('button'); template.className = 'table-icon-button wbs-excel-action'; template.id = 'download-wbs-template'; template.type = 'button'; template.innerHTML = '<span>⇩</span><b>템플릿 다운로드</b>';
  const upload = document.createElement('label'); upload.className = 'table-icon-button wbs-excel-action'; upload.title = 'Excel 업로드'; upload.innerHTML = '<span>⇧</span><b>Excel 업로드</b><input id="wbs-catalog-import" type="file" accept=".xlsx,.xls,.csv" hidden />';
  actions.prepend(upload); actions.prepend(template);
}
function addWbsToolbarFeatures() { if (currentAdminView !== 'wbs-master') return; const toolbar = adminViewRoot.querySelector('.wbs-master-toolbar'); if (!toolbar) return; let download = toolbar.querySelector('#download-wbs-catalog'); if (!download) { download = document.createElement('button'); download.className = 'button-secondary'; download.id = 'download-wbs-catalog'; download.type = 'button'; download.textContent = 'Excel 다운로드'; toolbar.insertBefore(download, toolbar.querySelector('#delete-selected-master-wbs')); } if (download.dataset.bound !== 'true') { download.dataset.bound = 'true'; download.addEventListener('click', downloadWbsCatalog); } enhanceWbsExcelActions(); const table = adminViewRoot.querySelector('.master-wbs-table table'); if (!table) return; bindMasterWbsEditing(table); addWbsColumnResizers(table); }
adminViewRoot.addEventListener('click', event => { const template = event.target.closest('#download-wbs-template'); if (template) downloadWbsTemplate(); });
adminViewRoot.addEventListener('change', event => { const input = event.target.closest('#wbs-catalog-import'); const file = input?.files?.[0]; if (!file) return; importWbsCatalog(file); input.value = ''; });
const adminToolbarObserver = new MutationObserver(addWbsToolbarFeatures);
adminToolbarObserver.observe(adminViewRoot, { childList:true, subtree:true });
try { const savedAuth = JSON.parse(sessionStorage.getItem(authStateKey)); if (savedAuth && roleLabels[savedAuth.role] && savedAuth.userId) signIn(savedAuth); } catch (_) { /* show the login screen */ }
