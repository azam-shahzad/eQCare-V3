/* What every click does.
   Rule: [css selector, text pattern (or null), target]
   Target: 'screen-id'  open that page          '+screen-id' open that popup on top
           '-'          close the top popup     '--'         close all popups
           'toast:…'    show a message          'a | b'      do both
   The first matching rule wins: the open popup or page first, then its module, then ALL. */
const NOTE = 'toast:Preview only. Nothing was saved.';
const NOOP = 'toast:Preview only. This button doesn’t do anything yet.';
const DONE = '-- | ' + NOTE;

const NAV = {
  Overview:   [['dashboard','Dashboard'],['console','Console'],['jobs','My jobs']],
  Management: [['bookings','Bookings'],['customers','Customers'],['services','Services'],['maintenance','Maintenance'],['invoices','Invoices']],
  Analytics:  [['reports','Reports'],['audit','Audit log'],['emails','Email log']],
  Workspace:  [['settings','Settings']],
};

/* first page of a module in each view */
const HOME = {
  dashboard:['dashboard','dashboard-orbit-bays'], console:['console-queue','console-orbit-first'], jobs:['jobs','jobs-orbit-running'],
  bookings:['bookings','bookings-orbit-status'], customers:['customers','customers-orbit-overview'], services:['services','services-orbit-services'],
  maintenance:['maintenance','maintenance-orbit-due'], invoices:['invoices','invoices-orbit-all'], reports:['reports','reports-orbit-revenue'],
  audit:['audit','audit-orbit-all'], emails:['emails','emails-orbit-all'], settings:['settings','settings-orbit-company'],
};

/* the same place in the other view */
const PAIRS = [
  ['customers','customers-orbit-companies'],['customers-direct','customers-orbit-direct'],
  ['services-addons','services-orbit-addons'],['services-recipes','services-orbit-recipes'],
  ['maintenance-home','maintenance-orbit-home'],['maintenance-intervals','maintenance-orbit-intervals'],
  ['bookings','bookings-orbit-all'],
  ['reports-washes','reports-orbit-washes'],['reports-services','reports-orbit-services'],['reports-customers','reports-orbit-customers'],['reports-operators','reports-orbit-operators'],
  ['audit-bookings','audit-orbit-bookings'],['audit-washes','audit-orbit-washes'],['audit-accounts','audit-orbit-accounts'],['audit-setup','audit-orbit-setup'],
  ['emails-sent','emails-orbit-sent'],['emails-skipped','emails-orbit-skipped'],['emails-failed','emails-orbit-failed'],['emails-waiting','emails-orbit-waiting'],
  ['settings-sites','settings-orbit-sites'],['settings-team','settings-orbit-team'],['settings-reviews','settings-orbit-customers'],
  ['settings-subscription','settings-orbit-billing'],['settings-fortnox','settings-orbit-billing'],['settings-notifications','settings-orbit-customers'],['settings-booking','settings-orbit-company'],
];

/* Orbit categories, top to bottom */
const ORBIT = {
  dashboard:['bays','business','queue','upcoming','invoices'], console:['first','queue','upcoming'], jobs:['running','today','week'],
  bookings:['status','today','all'], customers:['overview','companies','direct'], services:['services','addons','recipes'],
  maintenance:['due','home','intervals'], invoices:['all','send','overdue'], reports:['revenue','washes','services','customers','operators'],
  audit:['all','bookings','washes','accounts','setup'], emails:['all','sent','skipped','failed','waiting'], settings:['company','sites','team','customers','billing'],
};

/* tab bars: label -> page */
const TABS = {
  customers:{Companies:'customers','Direct pay':'customers-direct'},
  company:{Overview:'company-overview',Vehicles:'company-vehicles',Bookings:'company-bookings',Invoices:'company-invoices',Pricing:'company-pricing',Services:'company-services',Users:'company-users',Notifications:'company-notifications',Settings:'company-settings'},
  person:{Overview:'person-overview',Bookings:'person-bookings',Settings:'person-settings'},
  services:{Services:'services','Add-ons':'services-addons',Recipes:'services-recipes'},
  maintenance:{'Due list':'maintenance','No home site':'maintenance-home','Service intervals':'maintenance-intervals'},
  reports:{Revenue:'reports',Washes:'reports-washes',Services:'reports-services',Customers:'reports-customers',Operators:'reports-operators'},
  audit:{All:'audit',Bookings:'audit-bookings',Washes:'audit-washes',Accounts:'audit-accounts',Setup:'audit-setup'},
  emails:{All:'emails',Sent:'emails-sent',Skipped:'emails-skipped',Failed:'emails-failed',Waiting:'emails-waiting'},
  settings:{General:'settings','Booking address':'settings-booking','Wash sites':'settings-sites',Team:'settings-team',Reviews:'settings-reviews',Notifications:'settings-notifications',Fortnox:'settings-fortnox',Subscription:'settings-subscription'},
  site:{General:'+site-edit','Opening hours':'+site-hours','Blocked periods':'+site-blocked',Bays:'+site-bays'},
};

/* page to show behind a popup when it is opened straight from a link */
const BEHIND = {
  'vehicle-':'company-vehicles','override-':'company-pricing','service-grant':'company-services','user-invite':'company-users','company-edit':'company-settings','company-delete':'company-settings',
  'person-new':'customers-direct','person-edit':'person-settings','person-delete':'person-settings','billing-cycle':'customers-selected',
  'addon-':'services-addons','recipe-':'services-recipes','interval-':'maintenance-intervals','console-cancel':'console-wash',
  'site-':'settings-sites','blocked-':'settings-sites','washer-':'settings-team','member-':'settings-team','pin-set':'settings-team','review-':'settings-reviews',
};

const FLOW = {
  /* ---------- pages, by module ---------- */
  dashboard:[
    ['.cta',/reorder/i,'toast:Reordering the queue isn’t designed yet.'],['.cta',/booking/i,'@bookings'],['.cta',/invoice/i,'@invoices'],
    ['.site',null,'toast:Main site is the only site with data here.'],
    ['.row:not(.th)',/#\d/,'@invoices'],['.row:not(.th)',null,'@bookings'],
    ['.seg.f span',/7 days|Custom/,'toast:This preview only has data for the last 30 days.'],
    ['.seg.s span',/DKK|NOK/,'toast:This preview only draws the SEK chart.'],
  ],
  console:[
    ['.r2 .btn',/sign out/i,'console-pin | toast:Signed out.'],['.r2 .btn',/site/i,'toast:Main site is the only site with data here.'],
    ['.new',/drop-in/i,'+dropin-company'],
    ['.mb',/review/i,'+console-review'],['.mb',/start early/i,'+console-start-early'],['.mb',/mark no-show/i,'+console-review'],['.mb',/start anyway/i,'+console-start'],
    ['.mb',/next wash/i,'@console'],
  ],
  'console-queue':[['.stpr>span',/wash$/i,'+console-resume']],
  'console-wash':[['.mb',/^cancel/i,'+console-cancel'],['.mb',/wash done/i,'console-done'],['.stpr>span',/pick/i,'@console']],
  'console-pin':[['.nop',null,'console-pin-email']],
  'console-pin-email':[['.mb',/continue/i,'console-pin-pick'],['.nop',null,'console-pin']],
  'console-pin-pick':[['.nop',null,'console-pin-email']],
  'console-pin-confirm':[['.nop',null,'console-pin-pick']],
  jobs:[
    ['.mb',/open console/i,'console-pin'],['.mb',/job details|^open$/i,'+job-details'],['.row:not(.th)',null,'+job-details'],
  ],
  bookings:[
    ['.new',null,'+booking-new'],['.bak',null,'@bookings'],['.plt',null,'bookings-vehicle'],['.mb',/open/i,'+booking-details'],
    ['.mb',/clear/i,'bookings'],['.flt .btn',/all dates/i,'bookings-empty'],['.flt .btn',/upcoming/i,'bookings'],['.row:not(.th)',null,'+booking-details'],
  ],
  customers:[
    ['.imp2',null,'+companies-import'],['.new',/company/i,'+company-new'],['.new',/add customer/i,'+person-new'],['.new',/billing/i,'+billing-cycle'],
    ['.selb .btn',null,'customers'],['.co .bxk',null,'customers-selected'],
    ['.s4>div',/^companies/i,'customers'],['.s4>div',/^direct/i,'customers-direct'],
    ['.di',null,'person-overview'],['.co:not(.th)',null,'company-overview'],
    ['.bak',null,'@customers'],
  ],
  'customers-selected':[['.co .bxk',null,'check']],
  'invoices-selected':[['.iv .bxk',null,'check']],
  'company-vehicles':[['.new',null,'+vehicle-new'],['.mb',/edit/i,'+vehicle-edit'],['.mb',/delete/i,'+vehicle-delete']],
  'company-invoices':[['.mb',/open/i,'+invoice-sent']],
  'company-pricing':[['.new',/service/i,'+override-service'],['.new',/add-on/i,'+override-addon']],
  'company-services':[['.new',null,'+service-grant']],
  'company-users':[['.new',null,'+user-invite']],
  'company-settings':[['.mb',/edit/i,'+company-edit'],['.mb',/delete/i,'+company-delete']],
  'person-':[['.bak',null,'customers-direct'],['.mb',/edit/i,'+person-edit'],['.mb',/delete/i,'+person-delete']],
  services:[
    ['.s4>div',/^services/i,'services'],['.s4>div',/^add-ons/i,'services-addons'],['.s4>div',/^recipes/i,'services-recipes'],
    ['.new',/service/i,'+service-new'],['.new',/add-on/i,'+addon-new'],['.new',/recipe/i,'+recipe-new'],
  ],
  'services-addons':[['.mb',/edit/i,'+addon-edit']],
  'services-orbit-addons':[['.mb',null,'+addon-edit'],['.row:not(.th)',null,'+addon-edit']],
  'services-recipes':[['.mb',/edit/i,'+recipe-edit'],['.mb',/delete/i,'+recipe-delete']],
  'services-orbit-recipes':[['.mb',/edit/i,'+recipe-edit'],['.mb',/delete/i,'+recipe-delete']],
  maintenance:[
    ['.s4>div',/^due at/i,'maintenance'],['.s4>div',/^no home/i,'maintenance-home'],['.s4>div',/^service int/i,'maintenance-intervals'],
    ['.new',null,'+interval-new'],['.flt .btn',/main site/i,'maintenance-empty'],['.flt .btn',/åre/i,'maintenance'],
    ['.mb',/remove|set home/i,NOTE],
  ],
  invoices:[
    ['.new',/generate/i,'+invoices-generate'],['.new',/mark ready/i,'invoices | '+NOTE],['.selb .btn',null,'invoices'],['.iv .bxk',null,'invoices-selected'],
    ['.mb',/clear/i,'invoices'],['.flt .btn',/all sync/i,'invoices-empty'],['.flt .btn',/^synced/i,'invoices'],
  ],
  reports:[['.flt .btn',/export/i,'csv']],
  audit:[['.flt .btn',/all records/i,'audit-filter'],['.mb',/clear/i,'audit'],['.mnu p,.al9',null,'audit']],
  emails:[['.flt .btn',/all types/i,'emails-filter'],['.mb',/clear/i,'emails'],['.mnu p,.al9',null,'emails']],
  settings:[
    ['.new',/site/i,'+site-new'],['.new',/washer/i,'+washer-new'],['.new',/review/i,'+review-new'],['.new',/save/i,NOTE],
    ['.mb',/invite/i,'+member-invite'],['.mb',/pin/i,'+pin-set'],['.btn',/edit company/i,'settings'],
    ['.mb',/^copy/i,'copy'],
  ],
  'settings-sites':[['.mb',/edit/i,'+site-edit'],['.mb',/delete/i,'+site-delete']],
  'settings-orbit-sites':[['.mb',/edit/i,'+site-edit'],['.mb',/delete/i,'+site-delete']],
  'settings-reviews':[['.mb',/edit/i,'+review-edit'],['.mb',/delete/i,'+review-delete']],
  'settings-orbit-customers':[['.row:not(.th)',null,'+review-edit']],

  /* ---------- popups ---------- */
  'dropin-company':[['.mb',/next/i,'=dropin-service'],['.mb',/^add/i,NOTE]],
  'dropin-service':[['.mb',/back/i,'=dropin-company'],['.mb',/next/i,'=dropin-addons'],['.mb',/second/i,NOTE]],
  'dropin-addons':[['.mb',/back/i,'=dropin-service'],['.mb',/next|skip/i,'=dropin-operator']],
  'dropin-operator':[['.mb',/back/i,'=dropin-addons'],['.mb',/start/i,'console-wash']],
  'console-start':[['.mb.p',null,'console-wash']],
  'console-start-early':[['.mb.p',null,'console-wash']],
  'console-resume':[['.mb.p',null,'console-wash']],
  'console-review':[['.mb.p',null,'console-wash'],['.mb.d',null,DONE]],
  'console-cancel':[['.mb.d',null,'@console | toast:Wash cancelled.'],['.mb',null,'-']],
  'job-back':[['.mb.p',null,'console-pin']],
  'booking-details':[['.mb',/resend/i,'toast:Preview only. No email was sent.'],['.mb',/cancel/i,'+booking-cancel'],['.mb',/no-show/i,'+booking-noshow'],['.mb',/completed/i,'+booking-complete']],
  'job-details':[['.mb',/resend/i,'toast:Preview only. No email was sent.'],['.mb',/cancel/i,'+booking-cancel'],['.mb',/no-show/i,'+booking-noshow'],['.mb',/completed/i,'+booking-complete']],
  'service-edit':[['.mb.d',null,'+service-delete']],
  'service-private':[['.mb.d',null,'+service-delete']],
  'addon-edit':[['.mb.d',null,'+addon-delete']],
  'service-grant':[['.pick',null,DONE]],
  'invoices-generate':[['.mb',/preview/i,'=invoices-generate-none']],
  'invoices-generate-none':[['.mb',/preview/i,'=invoices-generate']],
  'invoice-draft':[['.mb',/delete/i,'+invoice-delete'],['.mb',/void/i,'+invoice-void-confirm'],['.mb.p',null,DONE]],
  'invoice-ready':[['.mb.d',null,'+invoice-void-confirm'],['.mb.p',null,DONE]],
  'invoice-sent':[['.mb',/credit/i,'+invoice-credit'],['.mb.p',null,DONE]],
  'site-blocked':[['.mb.mbx',/add/i,NOTE],['.ib,.xb',null,'+blocked-delete']],
  'site-bays':[['.mbx',null,NOTE]],
};

const ALL_POPUPS = [
  ['.xx',null,'-'],['.mb',/^(cancel|keep)/i,'-'],['.bt .mb.p,.df .mb.p,.bt .mb.d',null,DONE],['.mb,.new,.pick',null,NOOP],
];
const ALL_PAGES = [
  ['.pgd em:not(.x),.pgn em:not(.x)',null,'toast:This preview only has the first page.'],
  ['.flt .btn:not(.srch)',null,'toast:This filter’s options aren’t designed yet.'],
  ['.mb,.new,.pick',null,NOOP],
];
