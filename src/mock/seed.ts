import type { Chapter, ShowNotes, VersionRecord } from '../types';

export interface RegeneratedContent {
  titles: string[];
  intro: string;
  keyPoints: string[];
}

export interface SeedProject {
  notes: ShowNotes;
  alt: RegeneratedContent;
}

function chapter(id: string, startMs: number, title: string, summary: string): Chapter {
  return { id, startMs, title, summary };
}

const INTRO_101 =
  '这一期请到青禾智造的陈未然，聊聊一家做精密结构件的制造企业，怎么借助会员空间里的供应链资源，把打样周期从三个月压到三周。我们没有停在方法论，而是从一次失败的选品讲起：他如何在会员名录里逐家比对产能，如何用一张试产订单换来小批量产线的信任，又为什么坚持把研发留在本地、只把组装放到离客户更近的地方。最后他给正在做同类升级的会员企业留了三条可以照着做的建议。';

const INTRO_102 =
  '会员数据中台做完第一阶段之后，很多企业发现报表变多了，决策却没有变快。这一期请到澄野数据的周砚，拆解他们给会员企业做指标治理的顺序：先统一口径还是先做看板，哪些指标应该交给业务自己维护，以及为什么他们把百分之七十的精力花在数据责任人而不是工具上。节目里也会复盘一次失败的指标上线，说明治理节奏比工具选型更影响结果。';

const INTRO_103 =
  '会员运营最容易掉的坑，是把每一位会员都当成同一类客户。合序咨询的许听澜带来一套按活跃度与资源互补性分层的方法，讲清三个问题：分层之后运营动作如何跟着变，小团队怎么用一张表维持分层更新，以及为什么续费率不是唯一该看的指标。她还分享了一个只有六家会员参与的小型对接会，如何带来全年三分之一的合作线索。';

const INTRO_104 =
  '新材料企业的招商周期长、决策链复杂，用通用打法往往推不动。南屿新材的沈牧从一次失败的展会说起，讲他们如何把技术参数翻译成客户能听懂的场景语言，如何借助会员空间的同城活动把第一次拜访变成产线参观，以及怎样用一份两页纸的试样说明缩短技术评审。节目最后给招商团队留了一份可直接套用的沟通清单。';

const SEEDS: SeedProject[] = [
  {
    notes: {
      projectId: 'ip-2026-101',
      episodeTitle: '把打样周期从三个月压到三周',
      guestName: '陈未然',
      guestCompany: '青禾智造',
      status: 'draft',
      rejectionReason: null,
      isStale: true,
      staleReason: '转写稿于 12 月 6 日 09:12 更新，第 3 段有改动，建议重新生成节目介绍。',
      guestConfirmation: 'pending',
      guestConfirmNote: '已发出确认邮件，等待嘉宾回复。',
      titleCandidates: [
        { id: 't-101-a', text: '把打样周期从三个月压到三周' },
        { id: 't-101-b', text: '一家制造企业如何用会员名录找工厂' },
        { id: 't-101-c', text: '供应链不是采购，是产品定义的一部分' },
      ],
      selectedTitleId: 't-101-a',
      intro: INTRO_101,
      guestIntro: '陈未然，青禾智造联合创始人，做精密结构件十五年，长期关注中小制造企业的柔性供应链与工艺协同。',
      keyPoints: [
        '先用小批量试产订单验证产能，再谈年度框架',
        '会员名录的价值在产能与工艺标签，不在名片',
        '研发留在本地、组装靠近客户，物流成本反而下降',
        '供应链升级先从一款产品的一个部件开始',
      ],
      chapters: [
        chapter('c-101-1', 0, '开场：为什么要聊供应链', '从会员企业的共同困惑切入，说明本期选题的由来。'),
        chapter('c-101-2', 200000, '一次失败的选品', '样品合格、量产接不上，问题出在产能信息不对称。'),
        chapter('c-101-3', 585000, '在会员名录里找到试产工厂', '按工艺与产能标签筛选，逐家比对最小起订量。'),
        chapter('c-101-4', 1050000, '打样周期从三个月到三周', '一张试产订单换来产线信任，流程被重新排布。'),
        chapter('c-101-5', 1570000, '研发留在本地，组装靠近客户', '两地协同的边界怎么划，物流成本如何变化。'),
        chapter('c-101-6', 2045000, '给会员企业的三条建议', '从一款产品的一个部件开始，把验证做在前面。'),
      ],
      version: 3,
      updatedAt: '2026-12-06T09:20:00+08:00',
      transcriptUpdatedAt: '2026-12-06T09:12:00+08:00',
      audioDurationMs: 2520000,
    },
    alt: {
      titles: [
        '三个月到三周：一家工厂的供应链改造',
        '会员名录里的产能地图',
        '把打样交给谁：制造企业的选择题',
      ],
      intro:
        '打样周期能不能压缩，往往不取决于设备，而取决于信息能不能对上。这期节目里，青禾智造的陈未然把他们的改造过程拆成三步：先用一张试产订单确认对方的真实产能，再把工艺标签补进会员名录，最后按客户位置重新划分组装与研发的边界。他也坦率讲了第一次选品失败的原因，以及为什么小批量订单反而更容易建立长期信任。',
      keyPoints: [
        '把产能信息补进会员名录，比多跑展会更有效',
        '试产订单是最好的产能验证方式',
        '研发与组装的边界按客户位置重划',
      ],
    },
  },
  {
    notes: {
      projectId: 'ip-2026-102',
      episodeTitle: '指标治理：先统口径还是先做看板',
      guestName: '周砚',
      guestCompany: '澄野数据',
      status: 'in_review',
      rejectionReason: null,
      isStale: false,
      staleReason: null,
      guestConfirmation: 'confirmed',
      guestConfirmNote: '嘉宾已于 12 月 5 日确认标题与嘉宾介绍。',
      titleCandidates: [
        { id: 't-102-a', text: '指标治理：先统口径还是先做看板' },
        { id: 't-102-b', text: '数据中台上线之后，决策为什么没变快' },
        { id: 't-102-c', text: '把指标交给业务自己维护' },
      ],
      selectedTitleId: 't-102-a',
      intro: INTRO_102,
      guestIntro: '周砚，澄野数据合伙人，曾负责多个会员数据中台项目，关注指标治理与数据责任体系建设。',
      keyPoints: [
        '先统一口径，再做看板，顺序反了会反复返工',
        '把指标交给业务维护，数据团队只守规则',
        '数据责任人比工具选型更决定治理效果',
        '一次失败的指标上线，暴露的是流程问题',
      ],
      chapters: [
        chapter('c-102-1', 0, '开场：报表变多，决策没变快', '从会员企业的常见反馈切入本期主题。'),
        chapter('c-102-2', 245000, '先统口径还是先做看板', '两种路径的代价与适用场景对比。'),
        chapter('c-102-3', 640000, '指标该由谁维护', '业务维护、数据团队守规则的协作方式。'),
        chapter('c-102-4', 1120000, '一次失败的指标上线', '复盘口径反复变更导致的项目延期。'),
        chapter('c-102-5', 1680000, '给小团队的三条治理节奏', '按季度收敛指标数量，先做少数关键指标。'),
      ],
      version: 4,
      updatedAt: '2026-12-05T16:40:00+08:00',
      transcriptUpdatedAt: '2026-12-04T18:05:00+08:00',
      audioDurationMs: 2280000,
    },
    alt: {
      titles: [
        '数据中台建好了，为什么决策还是慢',
        '指标治理的三个顺序问题',
        '让业务自己维护指标，可行吗',
      ],
      intro:
        '数据中台的第一阶段往往以报表数量收尾，但决策速度未必提升。周砚在这期节目里给出一条更朴素的路径：先把口径收敛到少数关键指标，再让业务承担日常维护，数据团队只负责规则与审计。他也复盘了一次指标上线失败的过程，说明治理节奏为什么比工具选型更影响最终效果。',
      keyPoints: ['口径收敛优先于看板建设', '业务维护指标，数据团队守规则', '治理节奏决定项目成败'],
    },
  },
  {
    notes: {
      projectId: 'ip-2026-103',
      episodeTitle: '会员运营的分层与节奏',
      guestName: '许听澜',
      guestCompany: '合序咨询',
      status: 'approved',
      rejectionReason: null,
      isStale: false,
      staleReason: null,
      guestConfirmation: 'confirmed',
      guestConfirmNote: '嘉宾已确认全部内容，可用于会员空间内部展示。',
      titleCandidates: [
        { id: 't-103-a', text: '会员运营的分层与节奏' },
        { id: 't-103-b', text: '续费率不是唯一该看的指标' },
        { id: 't-103-c', text: '六家会员的小型对接会' },
      ],
      selectedTitleId: 't-103-a',
      intro: INTRO_103,
      guestIntro: '许听澜，合序咨询会员运营顾问，服务过多家产业园区与商会组织，关注会员分层与小型对接会设计。',
      keyPoints: [
        '分层维度除了活跃度，还要看资源互补性',
        '分层之后，运营动作要跟着变，否则分层没有意义',
        '小团队用一张表维持分层更新即可',
        '小型对接会也能带来可观的合作线索',
      ],
      chapters: [
        chapter('c-103-1', 0, '开场：所有会员都被当成同一类客户', '从一次无效的群发活动说起。'),
        chapter('c-103-2', 190000, '分层的两个维度', '活跃度与资源互补性如何组合使用。'),
        chapter('c-103-3', 560000, '运营动作怎么跟着分层变', '不同层级对应的触达频率与服务内容。'),
        chapter('c-103-4', 1010000, '六家会员的小型对接会', '小规模对接会的组织方式与结果复盘。'),
        chapter('c-103-5', 1460000, '一张表维持分层更新', '小团队可持续的维护方法。'),
      ],
      version: 4,
      updatedAt: '2026-12-03T11:05:00+08:00',
      transcriptUpdatedAt: '2026-12-01T20:30:00+08:00',
      audioDurationMs: 1980000,
    },
    alt: {
      titles: ['会员分层怎么做才有用', '从群发到小型对接会', '会员运营的节奏感'],
      intro:
        '会员运营的常见问题是把所有人放进同一个漏斗。许听澜用两个维度重新分层：活跃度决定触达频率，资源互补性决定推荐谁给谁。她解释了分层之后运营动作如何随之变化，也分享了六家会员参与的小型对接会如何带来全年约三分之一的合作线索。',
      keyPoints: ['分层要同时看活跃度与互补性', '运营动作必须跟着分层变化', '小型对接会的线索质量更高'],
    },
  },
  {
    notes: {
      projectId: 'ip-2026-104',
      episodeTitle: '新材料企业的招商沟通',
      guestName: '沈牧',
      guestCompany: '南屿新材',
      status: 'rejected',
      rejectionReason:
        '第 2 章标题与实际内容不符；嘉宾介绍缺少职务信息；简介第 3 句引用了未经确认的客户案例，请删除后重新提交。',
      isStale: false,
      staleReason: null,
      guestConfirmation: 'changes_requested',
      guestConfirmNote: '嘉宾要求把公司全称改为简称，并补充职务。',
      titleCandidates: [
        { id: 't-104-a', text: '新材料企业的招商沟通' },
        { id: 't-104-b', text: '把技术参数翻译成场景语言' },
        { id: 't-104-c', text: '两页纸的试样说明' },
      ],
      selectedTitleId: 't-104-a',
      intro: INTRO_104,
      guestIntro: '沈牧，南屿新材招商负责人，负责长三角区域的客户开发与技术支持协同。',
      keyPoints: [
        '技术参数要翻译成客户场景里的收益',
        '同城活动可以把第一次拜访变成产线参观',
        '两页纸的试样说明能缩短技术评审',
      ],
      chapters: [
        chapter('c-104-1', 0, '开场：一次没谈成的展会', '从展会上无人停留的展位说起。'),
        chapter('c-104-2', 215000, '把参数翻译成场景语言', '客户关心的是良率与交付，不是材料牌号。'),
        chapter('c-104-3', 620000, '从拜访到产线参观', '同城活动如何降低第一次拜访的门槛。'),
        chapter('c-104-4', 1080000, '两页纸的试样说明', '试样说明的结构与常见误区。'),
        chapter('c-104-5', 1520000, '给招商团队的沟通清单', '可套用的五步沟通流程。'),
      ],
      version: 4,
      updatedAt: '2026-12-02T15:30:00+08:00',
      transcriptUpdatedAt: '2026-12-02T10:00:00+08:00',
      audioDurationMs: 2100000,
    },
    alt: {
      titles: ['招商沟通从参数开始，还是在场景结束', '让技术评审快起来的试样说明', '新材料招商的五步清单'],
      intro:
        '新材料招商难在决策链长。沈牧从一次没谈成的展会讲起，说明他们如何把材料参数改写成客户能感知的收益，如何用同城活动把第一次拜访推进到产线参观，以及怎样用两页纸的试样说明缩短技术评审周期。最后他给出一份可直接套用的五步沟通清单。',
      keyPoints: ['用场景收益替代参数罗列', '同城活动降低首次拜访门槛', '试样说明控制在两页以内'],
    },
  },
];

export function createSeedProjects(): SeedProject[] {
  return JSON.parse(JSON.stringify(SEEDS)) as SeedProject[];
}

function cloneNotes(notes: ShowNotes): ShowNotes {
  return JSON.parse(JSON.stringify(notes)) as ShowNotes;
}

/**
 * Builds the version history shown in the history drawer. The first snapshot is
 * an earlier draft (shorter intro, three chapters) so the diff view has real
 * content to compare; later entries mirror the current content.
 */
export function buildSeedHistory(notes: ShowNotes): VersionRecord[] {
  const first = cloneNotes(notes);
  first.version = 1;
  first.intro = notes.intro.replace(/。$/, '。') + '（初稿版本，案例尚未补充完整。）';
  first.chapters = notes.chapters.slice(0, 3);
  first.keyPoints = notes.keyPoints.slice(0, 3);
  first.updatedAt = '2026-11-28T10:00:00+08:00';

  const second = cloneNotes(notes);
  second.version = 2;
  second.updatedAt = '2026-12-01T14:20:00+08:00';
  second.intro = notes.intro.replace(/[^。]*。$/, '这一段在人工修订时被重写了。');
  second.keyPoints = [...notes.keyPoints].reverse();
  second.chapters = notes.chapters.map((chapter, index) =>
    index === notes.chapters.length - 1 ? { ...chapter, title: '收尾与待补充' } : chapter,
  );

  const records: VersionRecord[] = [
    {
      id: notes.projectId + '-v1',
      version: 1,
      kind: 'seed',
      note: '初稿生成，章节与简介均为初版',
      author: 'AI 生成',
      createdAt: first.updatedAt,
      snapshot: first,
    },
    {
      id: notes.projectId + '-v2',
      version: 2,
      kind: 'regenerate',
      note: '按说明重新生成：补充案例细节，调整章节切分',
      author: '林知远',
      createdAt: second.updatedAt,
      snapshot: second,
    },
  ];

  if (notes.version >= 3) {
    const third = cloneNotes(notes);
    third.version = 3;
    records.push({
      id: notes.projectId + '-v3',
      version: 3,
      kind: 'manual_save',
      note: '人工修订：统一嘉宾职务写法',
      author: '林知远',
      createdAt: '2026-12-02T09:10:00+08:00',
      snapshot: third,
    });
  }

  if (notes.version >= 4) {
    const fourth = cloneNotes(notes);
    fourth.version = 4;
    records.push({
      id: notes.projectId + '-v4',
      version: 4,
      kind: 'submit_review',
      note: '提交复核',
      author: '林知远',
      createdAt: notes.status === 'rejected' ? '2026-12-02T10:00:00+08:00' : notes.updatedAt,
      snapshot: fourth,
    });
  }

  return records;
}
