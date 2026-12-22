/* next/next.js — FH145 preview: shared, tiny interactive layer for the
 * Hub preview pages. Does nothing on load (so static screenshots exactly
 * match the reference mockups); only acts on click.
 * - playFilm(key): opens a full-screen lightbox and plays the named film
 *   in place (no page navigation). Closes on Escape, backdrop click, or
 *   the close button. Respects prefers-reduced-motion (no autoplay in
 *   that case — the visitor presses play themselves).
 */
(function () {
  'use strict';

  var FILMS = {
    vision: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Hospitality_Industry_Film_v1.1.mp4',
      label: "Hospitality and travel: the story",
    },
    // FH159: per-industry hero films (bare 'vision' stays Hospitality's).
    energy_vision: {
      src: '/Intelligent_Business_Process_Hub/Energy/Energy_Industry_Film_v1.mp4',
      label: 'Energy: the story',
    },
    financialservices_vision: {
      src: '/Intelligent_Business_Process_Hub/FinancialServices/FinancialServices_Industry_Film_v1.mp4',
      label: 'Financial services: the story',
    },
    health_vision: {
      src: '/Intelligent_Business_Process_Hub/Health/Health_Industry_Film_v1.mp4',
      label: 'Health: the story',
    },
    manufacturing_vision: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Manufacturing_Industry_Film_v2.mp4',
      label: 'Manufacturing: the story',
    },
    // FH161 item 9: Sunita Raghavan's hero film (Education had none).
    education_vision: {
      src: '/Intelligent_Business_Process_Hub/Education/Education_Industry_Film_v1.mp4',
      label: 'State, local and education: the story',
    },
    professionalservices_vision: {
      src: '/Intelligent_Business_Process_Hub/ProfessionalServices/ProfessionalServices_Industry_Film_v1.mp4',
      label: 'Professional services: the story',
    },
    retail_vision: {
      src: '/Intelligent_Business_Process_Hub/Retail/Retail_Industry_Film_v1.mp4',
      label: 'Retail: the story',
    },
    telecom_vision: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Telecom_Industry_Film_v1.mp4',
      label: 'Telecom: the story',
    },
    outcome1: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_1_Disruption_Recovery.mp4',
      label: 'Disruption recovery: 1:05',
    },
    outcome2: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_2_Group_and_Events_Sales.mp4',
      label: 'Group and events sales: 1:07',
    },
    outcome3: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_3_Procure_to_Pay.mp4',
      label: 'Procure to pay and prime cost: 1:03',
    },
    // FH155 item 3: every outcome table chip across the 9 FH150-built
    // industries showed a play icon with a dash (always filmLen: null
    // in the data files) even though a real matching film exists for
    // every one of them under Outcomes/ on the live site -- confirmed
    // by ffprobe duration for all 31. Namespaced per industry (bare
    // outcome1/2/3 above stay Hospitality's) so no key collides.
    manufacturing_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_1_Order_to_Cash_With_Promise_Dates.mp4',
      label: 'Order to cash with promise dates: 1:09',
    },
    manufacturing_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_2_Order_to_Delivery_Exceptions.mp4',
      label: 'Order-to-delivery exceptions: 0:58',
    },
    manufacturing_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_3_Predictive_Maintenance.mp4',
      label: 'Predictive maintenance: 0:51',
    },
    manufacturing_outcome4: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_4_Quality_to_Supplier_Corrective_Action.mp4',
      label: 'Quality to supplier corrective action: 1:03',
    },
    manufacturing_outcome5: {
      src: '/Intelligent_Business_Process_Hub/Manufacturing/Outcomes/Manufacturing_5_Installed_Equipment_Service.mp4',
      label: 'Installed equipment service: 1:00',
    },
    hightech_vision: {
      src: '/Intelligent_Business_Process_Hub/HighTech/HighTech_Industry_Film_v2.mp4',
      label: 'Contoso Software: the story',
    },
    hightech_outcome1: {
      src: '/Intelligent_Business_Process_Hub/HighTech/Outcomes/HighTech_1_Quote_to_Cash_for_Subscriptions.mp4',
      label: 'Quote to cash for subscriptions: 1:14',
    },
    hightech_outcome2: {
      src: '/Intelligent_Business_Process_Hub/HighTech/Outcomes/HighTech_2_Returns_and_Repairs.mp4',
      label: 'Returns and repairs: 1:15',
    },
    hightech_outcome3: {
      src: '/Intelligent_Business_Process_Hub/HighTech/Outcomes/HighTech_3_Partner_Deal_to_Order.mp4',
      label: 'Partner deal to order: 1:14',
    },
    telecom_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Outcomes/Telecommunications_Media_1_Order_Fallout_to_Activation.mp4',
      label: 'Order fallout to activation: 0:52',
    },
    telecom_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Outcomes/Telecommunications_Media_2_Bill_Shock_to_Resolution.mp4',
      label: 'Bill shock to resolution: 0:51',
    },
    telecom_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Outcomes/Telecommunications_Media_3_Outage_to_Proactive_Credit.mp4',
      label: 'Outage to proactive credit: 0:49',
    },
    telecom_outcome4: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Outcomes/Telecommunications_Media_4_Business_Quote_to_Order.mp4',
      label: 'Business quote to order: 0:49',
    },
    telecom_outcome5: {
      src: '/Intelligent_Business_Process_Hub/Telecom/Outcomes/Telecommunications_Media_5_Failed_Payment_to_Kept_Subscriber.mp4',
      label: 'Failed payment to kept subscriber: 0:53',
    },
    health_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Health/Outcomes/Health_Life_Sciences_1_Medical_Supply_Recall.mp4',
      label: 'Medical supply recall: 0:53',
    },
    health_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Health/Outcomes/Health_Life_Sciences_2_Referral_to_Appointment.mp4',
      label: 'Referral to appointment: 0:52',
    },
    health_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Health/Outcomes/Health_Life_Sciences_3_Clinical_Trial_Billing.mp4',
      label: 'Clinical trial billing: 0:53',
    },
    financialservices_outcome1: {
      src: '/Intelligent_Business_Process_Hub/FinancialServices/Outcomes/Financial_Services_1_Commercial_Lending.mp4',
      label: 'Commercial lending: 0:58',
    },
    financialservices_outcome2: {
      src: '/Intelligent_Business_Process_Hub/FinancialServices/Outcomes/Financial_Services_2_Insurance_Claims.mp4',
      label: 'Insurance claims: 0:53',
    },
    financialservices_outcome3: {
      src: '/Intelligent_Business_Process_Hub/FinancialServices/Outcomes/Financial_Services_3_Client_Onboarding.mp4',
      label: 'Client onboarding: 0:56',
    },
    retail_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Retail/Outcomes/Retail_Consumer_Goods_1_Stockout_to_Shelf.mp4',
      label: 'Stockout to shelf: 0:55',
    },
    retail_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Retail/Outcomes/Retail_Consumer_Goods_2_Deductions_to_Cash.mp4',
      label: 'Deductions to cash: 0:56',
    },
    retail_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Retail/Outcomes/Retail_Consumer_Goods_3_Order_Issue_to_Resolution.mp4',
      label: 'Order issue to resolution: 0:56',
    },
    energy_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Energy/Outcomes/Energy_2_Work_Order_to_Asset_Maintenance.mp4',
      label: 'Work order to asset maintenance: 1:15',
    },
    energy_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Energy/Outcomes/Energy_1_Storm_Response_and_Restoration.mp4',
      label: 'Storm response and restoration: 1:18',
    },
    energy_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Energy/Outcomes/Energy_3_Field_Materials_Procure_to_Pay.mp4',
      label: 'Field materials procure to pay: 1:13',
    },
    professionalservices_outcome1: {
      src: '/Intelligent_Business_Process_Hub/ProfessionalServices/Outcomes/ProfessionalServices_1_Opportunity_to_Project_Setup.mp4',
      label: 'Opportunity to project setup: 1:16',
    },
    professionalservices_outcome2: {
      src: '/Intelligent_Business_Process_Hub/ProfessionalServices/Outcomes/ProfessionalServices_2_Time_and_Expense_to_Invoice.mp4',
      label: 'Time and expense to invoice: 1:15',
    },
    professionalservices_outcome3: {
      src: '/Intelligent_Business_Process_Hub/ProfessionalServices/Outcomes/ProfessionalServices_3_Resource_Planning_and_Staffing.mp4',
      label: 'Resource planning and staffing: 1:16',
    },
    education_outcome1: {
      src: '/Intelligent_Business_Process_Hub/Education/Outcomes/Education_1_Research_Grant_to_Spend.mp4',
      label: 'Research grant to spend: 1:14',
    },
    education_outcome2: {
      src: '/Intelligent_Business_Process_Hub/Education/Outcomes/Education_2_Campus_Facilities_Work_Orders.mp4',
      label: 'Campus facilities work orders: 1:11',
    },
    education_outcome3: {
      src: '/Intelligent_Business_Process_Hub/Education/Outcomes/Education_3_Student_Services_Case_to_Resolution.mp4',
      label: 'Student services case to resolution: 1:14',
    },
  };

  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var overlay = null;

  function closeFilm() {
    if (!overlay) return;
    var v = overlay.querySelector('video');
    if (v) v.pause();
    overlay.remove();
    overlay = null;
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') closeFilm();
  }

  window.playFilm = function (key) {
    var film = FILMS[key];
    if (!film) return;
    closeFilm();
    overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', film.label);
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:999;background:rgba(2,8,23,.86);' +
      'display:flex;align-items:center;justify-content:center;padding:32px';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeFilm();
    });
    var box = document.createElement('div');
    box.style.cssText = 'position:relative;max-width:1100px;width:100%';
    var closeBtn = document.createElement('button');
    closeBtn.setAttribute('aria-label', 'Close video');
    closeBtn.textContent = '\u2715';
    closeBtn.style.cssText =
      'position:absolute;top:-40px;right:0;background:none;border:0;' +
      'color:#fff;font-size:22px;cursor:pointer;line-height:1';
    closeBtn.addEventListener('click', closeFilm);
    var video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.style.cssText = 'width:100%;border-radius:12px;display:block;background:#000';
    var source = document.createElement('source');
    source.src = film.src;
    source.type = 'video/mp4';
    video.appendChild(source);
    box.appendChild(closeBtn);
    box.appendChild(video);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
    if (!REDUCE) {
      video.play().catch(function () {});
    }
  };
})();
