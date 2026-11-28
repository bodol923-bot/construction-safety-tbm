/**
 * 건설현장 공종별 안전점검 체크리스트 & TBM 정적 기준 데이터
 * - 4개 핵심 공종(가설공사, 토공사, 철골·콘크리트공사, 설비 배관·덕트공사)
 * - 공종별 주요 재해 유형, 현장 핵심 주의사항, 실무형 점검 항목(각 6개, 총 24개)
 */

window.SAFETY_TRADES = [
  {
    id: 'scaffolding',
    name: '가설공사',
    shortName: '가설공사',
    subtitle: '비계 · 작업발판 · 추락방호망 · 안전난간',
    accentColor: '#D97706',
    hazards: [
      { label: '추락', severity: 'high' },
      { label: '낙하·비래', severity: 'high' },
      { label: '비계 붕괴', severity: 'medium' }
    ],
    precautions: [
      '높이 2m 이상 고소작업 구간은 상부·중간 안전난간 및 발끝막이판 설치 상태를 작업 전 반드시 확인합니다.',
      '비계 벽이음 및 교차가새는 작업 편의를 이유로 임의 해체하지 않도록 TBM 시 반복 주지합니다.',
      '작업발판 위 과도한 자재 적재를 금지하고, 틈새·고정핀 이탈 여부를 수시 점검합니다.'
    ],
    items: [
      {
        id: 'scf-1',
        title: '시스템·강관비계 벽이음 및 가새 설치 상태',
        criteria: '벽이음 간격(수직·수평 5m 이내 기준) 준수, 교차가새 누락 여부 및 밑받침철물(자키베이스) 침하·수평 상태 확인',
        riskTag: '비계 붕괴',
        critical: true
      },
      {
        id: 'scf-2',
        title: '작업발판 폭·틈새 및 이탈방지 고정 상태',
        criteria: '발판 폭 40cm 이상, 발판 간 틈새 3cm 이하 유지 및 2개소 이상 견고한 결속·걸림고리 정상 체결 확인',
        riskTag: '추락',
        critical: true
      },
      {
        id: 'scf-3',
        title: '안전난간 및 발끝막이판 설치 적정성',
        criteria: '상부난간대(90~120cm), 중간난간대, 발끝막이판(10cm 이상) 전 구간 설치 및 임의 해체 구간 유무 확인',
        riskTag: '추락',
        critical: true
      },
      {
        id: 'scf-4',
        title: '추락방호망 및 낙하물방지망 설치·관리',
        criteria: '설치 높이(10m 이내) 및 내민 길이(2m 이상) 확보, 방호망 찢어짐·처짐 여부 및 망 내 낙하물 제거 상태 점검',
        riskTag: '낙하·비래',
        critical: false
      },
      {
        id: 'scf-5',
        title: '가설계단·승강설비 및 안전통로 확보',
        criteria: '지정 승강통로 확보, 계단 난간 및 미끄럼방지 조치, 이동식 사다리 아웃트리거 설치 및 2인 1조 작업 여부 확인',
        riskTag: '추락',
        critical: false
      },
      {
        id: 'scf-6',
        title: '고소작업자 개인보호구 착용 및 안전대 체결',
        criteria: '안전모 턱끈 체결, 안전대(2중 걸이) 지급 및 수평구명줄·안전대 부착설비 체결 여부 TBM 사전 확인',
        riskTag: '추락',
        critical: true
      }
    ]
  },
  {
    id: 'earthwork',
    name: '토공사',
    shortName: '토공사',
    subtitle: '굴착면 기울기 · 흙막이 지보공 · 중장비 접근 경계',
    accentColor: '#B45309',
    hazards: [
      { label: '붕괴·도괴', severity: 'high' },
      { label: '중장비 협착·충돌', severity: 'high' },
      { label: '매몰·추락', severity: 'medium' }
    ],
    precautions: [
      '강우·해빙기 또는 인근 진동 발생 직후에는 굴착 사면 균열·부석·용수 여부를 최우선 점검합니다.',
      '굴착기·덤프트럭 등 건설기계 선회·후진 반경 내 근로자 출입을 통제하고 전담 유도자(신호수)를 배치합니다.',
      '굴착면 상단(어깨 부위)에 토사·자재·장비를 과다 적재하지 않도록 적치 구역을 분리합니다.'
    ],
    items: [
      {
        id: 'ear-1',
        title: '굴착면 기울기 기준 준수 및 사면 균열 점검',
        criteria: '지반 종류별 적정 구배(예: 보통흙 습지 1:1~1:1.5) 유지, 굴착 사면 균열·부석·용수 등 붕괴 징후 유무 확인',
        riskTag: '붕괴·도괴',
        critical: true
      },
      {
        id: 'ear-2',
        title: '흙막이 지보공 부재 변형 및 체결 상태',
        criteria: '띠장·버팀보·중간말뚝·어스앵커 좌굴·이완·부식 여부 확인 및 계측기(경사계·변형률계) 관리기준 초과 여부 점검',
        riskTag: '붕괴·도괴',
        critical: true
      },
      {
        id: 'ear-3',
        title: '굴착 상부 주변 중량물·토사 적재 금지',
        criteria: '굴착면 단부 인접 구간 굴착토·철근·장비 등 상재하중 방치 여부 확인 및 이격 거리(최소 1m 이상) 확보',
        riskTag: '붕괴·매몰',
        critical: false
      },
      {
        id: 'ear-4',
        title: '건설기계 작업반경 통제 및 신호수 배치',
        criteria: '굴착기 선회반경 출입금지 구획 설정, 유도자(신호수) 배치, 후방카메라·경광등·후진경보음 정상 작동 점검',
        riskTag: '협착·충돌',
        critical: true
      },
      {
        id: 'ear-5',
        title: '굴착 구간 단부 추락방지 난간 및 승강계단',
        criteria: '굴착면 주변 방호울타리·안전난간 및 야간 경고등 설치, 작업자 전용 안전 승강통로 확보 상태 확인',
        riskTag: '추락',
        critical: false
      },
      {
        id: 'ear-6',
        title: '지하매설물 사전 탐지 및 배수·양수 관리',
        criteria: '가스·전력·통신·상하수도 도면 대조 및 줄파기 확인 완료, 배수로·양수기 가동으로 우수 유입 차단 확인',
        riskTag: '붕괴·감전',
        critical: false
      }
    ]
  },
  {
    id: 'steel-concrete',
    name: '철골·콘크리트공사',
    shortName: '철골·콘크리트',
    subtitle: '동바리 · 거푸집 · 양중 작업 · 개구부 덮개',
    accentColor: '#2563EB',
    hazards: [
      { label: '붕괴·도괴', severity: 'high' },
      { label: '추락', severity: 'high' },
      { label: '중량물 낙하·협착', severity: 'high' }
    ],
    precautions: [
      '콘크리트 타설 전 거푸집 동바리 조립도 준수 여부와 수평연결재·가새 체결 상태를 반드시 검측합니다.',
      '타워크레인·이동식크레인 양중 시 인양물 하부 출입을 철저히 통제하고 유도줄(태그라인)을 사용합니다.',
      '슬래브·E/V 피트·설비 샤프트 등 모든 개구부는 뒤집히지 않게 고정 덮개와 경고표지를 설치합니다.'
    ],
    items: [
      {
        id: 'stc-1',
        title: '거푸집 동바리 조립도 준수 및 수평연결재 체결',
        criteria: '시스템 동바리 수직·수평재 핀 체결, 가새 보강, U헤드·베이스 편심 여부 및 지반 침하 방지 조치 점검',
        riskTag: '붕괴·도괴',
        critical: true
      },
      {
        id: 'stc-2',
        title: '콘크리트 타설 순서 준수 및 펌프카 안전 확보',
        criteria: '일시 집중 타설 금지(편심 하중 방지), 펌프카 붐대 고압선 이격·아웃트리거 지반 보강 및 타설 감시자 배치 확인',
        riskTag: '붕괴·전도',
        critical: true
      },
      {
        id: 'stc-3',
        title: '양중 작업(철골·거푸집) 줄걸이 및 하부 통제',
        criteria: '슬링벨트·와이어로프 손상 및 샤클 체결 점검, 인양 하부 출입금지 구획 및 유도줄(태그라인) 사용 여부 확인',
        riskTag: '낙하·협착',
        critical: true
      },
      {
        id: 'stc-4',
        title: '철골 상부 작업 시 구명줄 및 추락방호망 설치',
        criteria: '철골 보·기둥 수평구명줄 설치, 이동 시 안전대 상시 체결 및 하부 추락방호망 설치 상태 확인',
        riskTag: '추락',
        critical: true
      },
      {
        id: 'stc-5',
        title: '바닥·벽체 개구부 고정형 덮개 및 표지 설치',
        criteria: '개구부 덮개 밀림·뒤집힘 방지 고정 조치, 충분한 하중 강도 확보 및 "개구부 추락주의" 표지 부착 확인',
        riskTag: '추락',
        critical: true
      },
      {
        id: 'stc-6',
        title: '돌출 철근 찔림방지 캡 및 가공기계 방호장치',
        criteria: '수직 돌출 철근 보호캡 설치, 철근 절단·절곡기 방호덮개 작동 상태 및 작업 통로 정리정돈 확인',
        riskTag: '찔림·협착',
        critical: false
      }
    ]
  },
  {
    id: 'mep-duct',
    name: '설비 배관·덕트공사',
    shortName: '설비 배관·덕트',
    subtitle: '고소작업대 · 용접/화기 · 중량물 인양 · 밀폐/협소공간',
    accentColor: '#0D9488',
    hazards: [
      { label: '화재·폭발', severity: 'high' },
      { label: '협착·추락', severity: 'high' },
      { label: '질식·감전', severity: 'high' }
    ],
    precautions: [
      '고소작업대(시저리프트 등) 상승 시 천장 배관·철골 구조물과의 끼임 예방을 위해 과상승방지장치 작동을 필수 확인합니다.',
      '용접·절단 등 화기작업 전 허가서 승인, 가연물 제거, 불티비산방지포·소화기 비치 및 화재감시자를 배치합니다.',
      '기계실·피트·지하 협소공간 출입 전 산소·유해가스 농도를 측정하고 연속 환기팬을 가동합니다.'
    ],
    items: [
      {
        id: 'mep-1',
        title: '고소작업대(시저리프트 등) 안전장치 및 바닥 상태',
        criteria: '과상승방지장치·비상정지스위치 정상 작동, 아웃트리거 설치, 경사·단차 없는 평탄한 바닥 및 안전대 체결 확인',
        riskTag: '추락·협착',
        critical: true
      },
      {
        id: 'mep-2',
        title: '용접·절단 화기작업 허가 및 화재 예방 조치',
        criteria: '화기작업허가서 발급, 반경 내 단열재 등 가연물 제거, 불티비산방지포·소화기 비치 및 화재감시자 배치 확인',
        riskTag: '화재·폭발',
        critical: true
      },
      {
        id: 'mep-3',
        title: '배관·덕트 중량물 인양(체인블록·호이스트) 점검',
        criteria: '인양 앵커·체인블록 정격하중 준수, 훅 해지장치(이탈방지 걸쇠) 정상 여부 및 인양 하부 출입통제 확인',
        riskTag: '낙하·협착',
        critical: true
      },
      {
        id: 'mep-4',
        title: '밀폐·협소공간 산소·유해가스 측정 및 환기',
        criteria: '피트·기계실 진입 전 산소(18~23.5%)·유해가스 농도 측정 기록, 환기팬 연속 가동 및 외부 감시인 배치 확인',
        riskTag: '질식·중독',
        critical: true
      },
      {
        id: 'mep-5',
        title: '전동공구·용접기 감전 예방 및 가설분전반 관리',
        criteria: '누전차단기 작동 테스트, 교류아크용접기 자동전격방지기 부착, 전선 피복 손상 점검 및 침수 방지 가공배선 확인',
        riskTag: '감전',
        critical: false
      },
      {
        id: 'mep-6',
        title: '배관 압력시험 구역 통제 및 덕트 취급 베임 예방',
        criteria: '수압·기압 시험 중 압력계 감시 및 구역 출입통제, 덕트 판재 절단면 취급 시 베임방지 장갑 착용 및 자재 결속 확인',
        riskTag: '파열·베임',
        critical: false
      }
    ]
  }
];

/**
 * 시연용 샘플 데이터 (1클릭 데모 채우기 기능에 사용)
 */
window.SAFETY_DEMO_STATE = {
  siteName: 'OO 스마트물류센터 신축공사 (A동)',
  inspectorName: '김안전 (안전보건관리팀)',
  checks: {
    'scf-1': { status: 'pass', note: '동측 외벽 벽이음 간격 4.5m 양호' },
    'scf-2': { status: 'pass', note: '' },
    'scf-3': { status: 'action', note: '3층 동측 비계 모서리 발끝막이판 1개소 탈락 → 작업 전 즉시 보수 필요' },
    'scf-4': { status: 'pass', note: '낙하물방지망 내부 잔재물 제거 완료' },
    'scf-5': { status: 'pass', note: '' },
    'scf-6': { status: 'pass', note: 'TBM 시 안전대 2중 걸이 체결 확인' },

    'ear-1': { status: 'pass', note: '전일 강우 후 사면 균열·용수 없음' },
    'ear-2': { status: 'pass', note: '계측치 관리기준 이내' },
    'ear-3': { status: 'action', note: '북측 굴착면 상단 부근 철근 다발 적치 확인 → 2m 이상 이격 이동 조치' },
    'ear-4': { status: 'pass', note: '굴착기 신호수 1명 상시 배치' },
    'ear-5': { status: 'pass', note: '' },
    'ear-6': { status: 'na', note: '해당 구역 지하매설물 이설 완료 구간' },

    'stc-1': { status: 'pass', note: '2층 보·슬래브 동바리 조립도 검측 완료' },
    'stc-2': { status: 'na', note: '금일 콘크리트 타설 일정 없음' },
    'stc-3': { status: 'pass', note: '슬링벨트 2개소 상태 양호, 태그라인 사용' },
    'stc-4': { status: 'pass', note: '' },
    'stc-5': { status: 'action', note: '2층 E/V 피트 개구부 덮개 고정 못 일부 이완 → 재고정 및 경고표지 재부착' },
    'stc-6': { status: 'pass', note: '' },

    'mep-1': { status: 'pass', note: '시저리프트 2대 과상승방지봉 정상 작동' },
    'mep-2': { status: 'action', note: '지하1층 기계실 배관 용접부 인근 소화기 1대 압력 부족 → 정상 소화기 교체 후 작업 개시' },
    'mep-3': { status: 'pass', note: '체인블록 1톤 해지장치 정상' },
    'mep-4': { status: 'pass', note: '산소 20.9%, CO 0ppm 확인 및 송풍기 가동' },
    'mep-5': { status: 'pass', note: '' },
    'mep-6': { status: 'na', note: '배관 수압시험 차주 진행 예정' }
  }
};
