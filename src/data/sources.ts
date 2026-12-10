/**
 * Every citation used in the course. PMIDs and DOIs were checked against PubMed
 * (NCBI E-utilities) in December 2026.
 */
export interface Source {
  short: string;
  citation: string;
  pmid?: string;
  doi?: string;
  url?: string;
}

const s = (short: string, citation: string, ids: { pmid?: string; doi?: string; url?: string } = {}): Source => ({
  short,
  citation,
  ...ids,
});

export const sources = {
  // Why this matters
  casscells1978: s('Casscells 1978', 'Casscells W, Schoenberger A, Graboys TB. Interpretation by physicians of clinical laboratory results. N Engl J Med. 1978;299:999-1001.', { pmid: '692627' }),
  manrai2014: s('Manrai 2014', "Manrai AK, Bhatia G, Strymish J, Kohane IS, Jain SH. Medicine's uncomfortable relationship with math: calculating positive predictive value. JAMA Intern Med. 2014;174:991-3.", { pmid: '24756486', doi: '10.1001/jamainternmed.2014.1059' }),
  morgan2021: s('Morgan 2021', 'Morgan DJ, Pineles L, Owczarzak J, et al. Accuracy of practitioner estimates of probability of diagnosis before and after testing. JAMA Intern Med. 2021;181:747-55.', { pmid: '33818595', doi: '10.1001/jamainternmed.2021.0269' }),
  zhi2013: s('Zhi 2013', 'Zhi M, Ding EL, Theisen-Toupal J, Whelan J, Arnaout R. The landscape of inappropriate laboratory testing: a 15-year meta-analysis. PLoS One. 2013;8:e78962.', { pmid: '24260139', doi: '10.1371/journal.pone.0078962' }),
  newmantoker2024: s('Newman-Toker 2024', 'Newman-Toker DE, Nassery N, Schaffer AC, et al. Burden of serious harms from diagnostic error in the USA. BMJ Qual Saf. 2024;33:109-20.', { pmid: '37460118', doi: '10.1136/bmjqs-2021-014130' }),
  ganguli2019: s('Ganguli 2019', 'Ganguli I, Simpkin AL, Lupo C, et al. Cascades of care after incidental findings in a US national survey of physicians. JAMA Netw Open. 2019;2:e1913325.', { pmid: '31617925', doi: '10.1001/jamanetworkopen.2019.13325' }),
  eaton2017: s('Eaton 2017', 'Eaton KP, Levy K, Soong C, et al. Evidence-based guidelines to eliminate repetitive laboratory testing. JAMA Intern Med. 2017;177:1833-9.', { pmid: '29049500', doi: '10.1001/jamainternmed.2017.5152' }),
  salisbury2011: s('Salisbury 2011', 'Salisbury AC, Reid KJ, Alexander KP, et al. Diagnostic blood loss from phlebotomy and hospital-acquired anemia during acute myocardial infarction. Arch Intern Med. 2011;171:1646-53.', { pmid: '21824940', doi: '10.1001/archinternmed.2011.361' }),
  ahn2014: s('Ahn 2014', 'Ahn HS, Kim HJ, Welch HG. Korea\'s thyroid-cancer "epidemic" — screening and overdiagnosis. N Engl J Med. 2014;371:1765-7.', { pmid: '25372084', doi: '10.1056/NEJMp1409841' }),
  schein2000: s('Schein 2000', 'Schein OD, Katz J, Bass EB, et al. The value of routine preoperative medical testing before cataract surgery. N Engl J Med. 2000;342:168-75.', { pmid: '10639542' }),
  chen2015: s('Chen 2015', 'Chen CL, Lin GA, Bardach NS, et al. Preoperative medical testing in Medicare patients undergoing cataract surgery. N Engl J Med. 2015;372:1530-8.', { pmid: '25875258', doi: '10.1056/NEJMsa1410846' }),

  // Learning science
  gigerenzer1995: s('Gigerenzer 1995', 'Gigerenzer G, Hoffrage U. How to improve Bayesian reasoning without instruction: frequency formats. Psychol Rev. 1995;102:684-704.', { doi: '10.1037/0033-295X.102.4.684' }),
  mcdowell2017: s('McDowell 2017', 'McDowell M, Jacobs P. Meta-analysis of the effect of natural frequencies on Bayesian reasoning. Psychol Bull. 2017;143:1273-312.', { pmid: '29048176', doi: '10.1037/bul0000126' }),
  roediger2006: s('Roediger 2006', 'Roediger HL, Karpicke JD. Test-enhanced learning: taking memory tests improves long-term retention. Psychol Sci. 2006;17:249-55.', { pmid: '16507066' }),

  // Test accuracy & Bayesian reasoning
  pewsner2004: s('Pewsner 2004', 'Pewsner D, Battaglia M, Minder C, et al. Ruling a diagnosis in or out with "SpPIn" and "SnNOut": a note of caution. BMJ. 2004;329:209-13.', { pmid: '15271832' }),
  ransohoff1978: s('Ransohoff 1978', 'Ransohoff DF, Feinstein AR. Problems of spectrum and bias in evaluating the efficacy of diagnostic tests. N Engl J Med. 1978;299:926-30.', { pmid: '692598' }),
  leeflang2013: s('Leeflang 2013', "Leeflang MM, Rutjes AW, Reitsma JB, Hooft L, Bossuyt PM. Variation of a test's sensitivity and specificity with disease prevalence. CMAJ. 2013;185:E537-44.", { pmid: '23798453', doi: '10.1503/cmaj.121286' }),
  lijmer1999: s('Lijmer 1999', 'Lijmer JG, Mol BW, Heisterkamp S, et al. Empirical evidence of design-related bias in studies of diagnostic tests. JAMA. 1999;282:1061-6.', { pmid: '10493205' }),
  jaeschke1994: s('Jaeschke 1994', "Jaeschke R, Guyatt GH, Sackett DL. Users' guides to the medical literature. III. How to use an article about a diagnostic test. B. What are the results and will they help me in caring for my patients? JAMA. 1994;271:703-7.", { pmid: '8309035' }),
  mcgee2002: s('McGee 2002', 'McGee S. Simplifying likelihood ratios. J Gen Intern Med. 2002;17:646-9.', { pmid: '12213147' }),
  guyatt1990: s('Guyatt 1990', 'Guyatt GH, Patterson C, Ali M, et al. Diagnosis of iron-deficiency anemia in the elderly. Am J Med. 1990;88:205-9.', { pmid: '2178409' }),
  fagan1975: s('Fagan 1975', "Fagan TJ. Nomogram for Bayes's theorem. N Engl J Med. 1975;293:257.", { pmid: '1143310' }),
  pauker1980: s('Pauker 1980', 'Pauker SG, Kassirer JP. The threshold approach to clinical decision making. N Engl J Med. 1980;302:1109-17.', { pmid: '7366635' }),
  hanley1982: s('Hanley 1982', 'Hanley JA, McNeil BJ. The meaning and use of the area under a receiver operating characteristic (ROC) curve. Radiology. 1982;143:29-36.', { pmid: '7063747' }),
  vancalster2019: s('Van Calster 2019', 'Van Calster B, McLernon DJ, van Smeden M, et al. Calibration: the Achilles heel of predictive analytics. BMC Med. 2019;17:230.', { pmid: '31842878', doi: '10.1186/s12916-019-1466-7' }),

  // Test accuracy data
  cohen2016: s('Cohen 2016 (Cochrane)', 'Cohen JF, Bertille N, Cohen R, Chalumeau M. Rapid antigen detection test for group A streptococcus in children with pharyngitis. Cochrane Database Syst Rev. 2016;7:CD010502.', { pmid: '27374000', doi: '10.1002/14651858.CD010502.pub2' }),
  shulman2012: s('Shulman 2012 (IDSA)', 'Shulman ST, Bisno AL, Clegg HW, et al. Clinical practice guideline for the diagnosis and management of group A streptococcal pharyngitis: 2012 update by the IDSA. Clin Infect Dis. 2012;55:e86-102.', { pmid: '22965026', doi: '10.1093/cid/cis629' }),
  dinnes2022: s('Dinnes 2022 (Cochrane)', 'Dinnes J, Sharma P, Berhane S, et al. Rapid, point-of-care antigen tests for diagnosis of SARS-CoV-2 infection. Cochrane Database Syst Rev. 2022;7:CD013705.', { pmid: '35866452', doi: '10.1002/14651858.CD013705.pub3' }),
  wacker2013: s('Wacker 2013', 'Wacker C, Prkno A, Brunkhorst FM, Schlattmann P. Procalcitonin as a diagnostic marker for sepsis: a systematic review and meta-analysis. Lancet Infect Dis. 2013;13:426-35.', { pmid: '23375419', doi: '10.1016/S1473-3099(12)70323-7' }),
  maisel2002: s('Maisel 2002', 'Maisel AS, Krishnaswamy P, Nowak RM, et al. Rapid measurement of B-type natriuretic peptide in the emergency diagnosis of heart failure. N Engl J Med. 2002;347:161-7.', { pmid: '12124404' }),
  stein2004: s('Stein 2004', 'Stein PD, Hull RD, Patel KC, et al. D-dimer for the exclusion of acute venous thrombosis and pulmonary embolism: a systematic review. Ann Intern Med. 2004;140:589-602.', { pmid: '15096330' }),
  schouten2013: s('Schouten 2013', 'Schouten HJ, Geersing GJ, Koek HL, et al. Diagnostic accuracy of conventional or age adjusted D-dimer cut-off values in older patients with suspected venous thromboembolism: systematic review and meta-analysis. BMJ. 2013;346:f2492.', { pmid: '23645857', doi: '10.1136/bmj.f2492' }),
  righini2014: s('Righini 2014 (ADJUST-PE)', 'Righini M, Van Es J, Den Exter PL, et al. Age-adjusted D-dimer cutoff levels to rule out pulmonary embolism: the ADJUST-PE study. JAMA. 2014;311:1117-24.', { pmid: '24643601', doi: '10.1001/jama.2014.2135' }),
  pickering2017: s('Pickering 2017', 'Pickering JW, Than MP, Cullen L, et al. Rapid rule-out of acute myocardial infarction with a single high-sensitivity cardiac troponin T measurement below the limit of detection: a collaborative meta-analysis. Ann Intern Med. 2017;166:715-24.', { pmid: '28418520', doi: '10.7326/M16-2562' }),
  chivese2022: s('Chivese 2022', 'Chivese T, Hirst J, Matizanadzo JT, et al. The diagnostic accuracy of HbA1c, compared to the oral glucose tolerance test, for screening for type 2 diabetes mellitus in Africa: a systematic review and meta-analysis. Diabet Med. 2022;39:e14754.', { pmid: '34854127', doi: '10.1111/dme.14754' }),

  // Guidelines & pathways
  gulati2021: s('Gulati 2021 (AHA/ACC chest pain)', '2021 AHA/ACC/ASE/CHEST/SAEM/SCCT/SCMR guideline for the evaluation and diagnosis of chest pain. Gulati M, Levy PD, Mukherjee D, et al. Circulation. 2021;144:e368-e454.', { pmid: '34709879', doi: '10.1161/CIR.0000000000001029' }),
  rao2025: s('Rao 2025 (ACC/AHA ACS)', '2025 ACC/AHA/ACEP/NAEMSP/SCAI guideline for the management of patients with acute coronary syndromes. Rao SV, O\'Donoghue ML, Ruel M, et al. Circulation. 2025;151:e771-e862.', { pmid: '40014670', doi: '10.1161/CIR.0000000000001309' }),
  byrne2023: s('Byrne 2023 (ESC ACS)', '2023 ESC Guidelines for the management of acute coronary syndromes. Byrne RA, Rossello X, Coughlan JJ, et al. Eur Heart J. 2023;44:3720-826.', { pmid: '37622654', doi: '10.1093/eurheartj/ehad191' }),
  mahler2015: s('Mahler 2015 (HEART Pathway)', 'Mahler SA, Riley RF, Hiestand BC, et al. The HEART Pathway randomized trial: identifying emergency department patients with acute chest pain for early discharge. Circ Cardiovasc Qual Outcomes. 2015;8:195-203.', { pmid: '25737484', doi: '10.1161/CIRCOUTCOMES.114.001384' }),
  creager2026: s('Creager 2026 (AHA/ACC PE)', '2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN guideline for the evaluation and management of acute pulmonary embolism in adults. Creager MA, et al. Circulation. 2026;153:e977-e1051.', { pmid: '41712677', doi: '10.1161/CIR.0000000000001415' }),
  konstantinides2020: s('Konstantinides 2020 (ESC PE)', '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism. Konstantinides SV, Meyer G, Becattini C, et al. Eur Heart J. 2020;41:543-603.', { pmid: '31504429', doi: '10.1093/eurheartj/ehz405' }),
  vanderhulle2017: s('van der Hulle 2017 (YEARS)', 'van der Hulle T, Cheung WY, Kooij S, et al. Simplified diagnostic management of suspected pulmonary embolism (the YEARS study). Lancet. 2017;390:289-97.', { pmid: '28549662', doi: '10.1016/S0140-6736(17)30885-1' }),
  vanderpol2019: s('van der Pol 2019', 'van der Pol LM, Tromeur C, Bistervels IM, et al. Pregnancy-adapted YEARS algorithm for diagnosis of suspected pulmonary embolism. N Engl J Med. 2019;380:1139-49.', { pmid: '30893534', doi: '10.1056/NEJMoa1813865' }),
  kearon2019: s('Kearon 2019 (PEGeD)', 'Kearon C, de Wit K, Parpia S, et al. Diagnosis of pulmonary embolism with d-dimer adjusted to clinical probability. N Engl J Med. 2019;381:2125-34.', { pmid: '31774957', doi: '10.1056/NEJMoa1909159' }),
  freund2018: s('Freund 2018 (PROPER)', 'Freund Y, Cachanado M, Aubry A, et al. Effect of the Pulmonary Embolism Rule-Out Criteria on subsequent thromboembolic events among low-risk emergency department patients: the PROPER randomized clinical trial. JAMA. 2018;319:559-66.', { pmid: '29450523', doi: '10.1001/jama.2017.21904' }),
  kline2004: s('Kline 2004 (PERC)', 'Kline JA, Mitchell AM, Kabrhel C, Richman PB, Courtney DM. Clinical criteria to prevent unnecessary diagnostic testing in emergency department patients with suspected pulmonary embolism. J Thromb Haemost. 2004;2:1247-55.', { pmid: '15304025' }),
  lessler2010: s('Lessler 2010', 'Lessler AL, Isserman JA, Agarwal R, Palevsky HI, Pines JM. Testing low-risk patients for suspected pulmonary embolism: a decision analysis. Ann Emerg Med. 2010;55:316-26.', { pmid: '20061065', doi: '10.1016/j.annemergmed.2009.12.001' }),
  prescott2026: s('Surviving Sepsis 2026', 'Prescott HC, Antonelli M, Alhazzani W, et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2026. Crit Care Med. 2026;54:725-812 (also Intensive Care Med. 2026;52:863-936).', { pmid: '41869847', doi: '10.1097/CCM.0000000000007075' }),
  fabre2020: s('Fabre 2020', 'Fabre V, Sharara SL, Salinas AB, et al. Does this patient need blood cultures? A scoping review of indications for blood cultures in adult nonneutropenic inpatients. Clin Infect Dis. 2020;71:1339-47.', { pmid: '31942949', doi: '10.1093/cid/ciaa039' }),
  metlay2019: s('Metlay 2019 (ATS/IDSA CAP)', 'Metlay JP, Waterer GW, Long AC, et al. Diagnosis and treatment of adults with community-acquired pneumonia: an official clinical practice guideline of the ATS and IDSA. Am J Respir Crit Care Med. 2019;200:e45-e67.', { pmid: '31573350', doi: '10.1164/rccm.201908-1581ST' }),
  nicolle2019: s('Nicolle 2019 (IDSA ASB)', 'Nicolle LE, Gupta K, Bradley SF, et al. Clinical practice guideline for the management of asymptomatic bacteriuria: 2019 update by the IDSA. Clin Infect Dis. 2019;68:e83-e110.', { pmid: '30895288', doi: '10.1093/cid/ciy1121' }),
  mcdonald2018: s('McDonald 2018 (IDSA/SHEA C. diff)', 'McDonald LC, Gerding DN, Johnson S, et al. Clinical practice guidelines for Clostridium difficile infection in adults and children: 2017 update by IDSA and SHEA. Clin Infect Dis. 2018;66:e1-e48.', { pmid: '29462280', doi: '10.1093/cid/cix1085' }),
  polage2015: s('Polage 2015', 'Polage CR, Gyorke CE, Kennedy MA, et al. Overdiagnosis of Clostridium difficile infection in the molecular test era. JAMA Intern Med. 2015;175:1792-801.', { pmid: '26348734', doi: '10.1001/jamainternmed.2015.4114' }),
  fassnacht2023: s('Fassnacht 2023 (ESE/ENSAT)', 'Fassnacht M, Tsagarakis S, Terzolo M, et al. European Society of Endocrinology clinical practice guidelines on the management of adrenal incidentalomas, in collaboration with ENSAT. Eur J Endocrinol. 2023;189:G1-G42.', { pmid: '37318239', doi: '10.1093/ejendo/lvad066' }),
  demay2024: s('Demay 2024 (Endocrine Society)', 'Demay MB, Pittas AG, Bikle DD, et al. Vitamin D for the prevention of disease: an Endocrine Society clinical practice guideline. J Clin Endocrinol Metab. 2024;109:1907-47.', { pmid: '38828931', doi: '10.1210/clinem/dgae290' }),
  garber2012: s('Garber 2012 (AACE/ATA)', 'Garber JR, Cobin RH, Gharib H, et al. Clinical practice guidelines for hypothyroidism in adults: cosponsored by the AACE and the ATA. Thyroid. 2012;22:1200-35.', { pmid: '22954017', doi: '10.1089/thy.2012.0205' }),
  bekkering2019: s('Bekkering 2019 (BMJ Rapid Rec)', 'Bekkering GE, Agoritsas T, Lytvyn L, et al. Thyroid hormones treatment for subclinical hypothyroidism: a clinical practice guideline. BMJ. 2019;365:l2006.', { pmid: '31088853', doi: '10.1136/bmj.l2006' }),
  stott2017: s('Stott 2017 (TRUST)', 'Stott DJ, Rodondi N, Kearney PM, et al. Thyroid hormone therapy for older adults with subclinical hypothyroidism. N Engl J Med. 2017;376:2534-44.', { pmid: '28402245', doi: '10.1056/NEJMoa1603825' }),
  li2020: s('Li 2020 (AACC biotin)', 'Li D, Ferguson A, Cervinski MA, Lynch KL, Kyle PB. AACC guidance document on biotin interference in laboratory tests. J Appl Lab Med. 2020;5:575-87.', { pmid: '32445355', doi: '10.1093/jalm/jfz010' }),

  macmahon2017: s('MacMahon 2017 (Fleischner)', 'MacMahon H, Naidich DP, Goo JM, et al. Guidelines for management of incidental pulmonary nodules detected on CT images: from the Fleischner Society 2017. Radiology. 2017;284:228-43.', { pmid: '28240562', doi: '10.1148/radiol.2017161659' }),
  beers2023: s('AGS Beers Criteria 2023', 'By the 2023 American Geriatrics Society Beers Criteria Update Expert Panel. American Geriatrics Society 2023 updated AGS Beers Criteria for potentially inappropriate medication use in older adults. J Am Geriatr Soc. 2023;71:2052-81.', { pmid: '37139824', doi: '10.1111/jgs.18372' }),

  // Laboratory medicine
  carraro2007: s('Carraro 2007', 'Carraro P, Plebani M. Errors in a stat laboratory: types and frequencies 10 years later. Clin Chem. 2007;53:1338-42.', { pmid: '17525103' }),
  don1990: s('Don 1990', 'Don BR, Sebastian A, Cheitlin M, Christiansen M, Schambelan M. Pseudohyperkalemia caused by fist clenching during phlebotomy. N Engl J Med. 1990;322:1290-2.', { pmid: '2325722' }),
  lippi2008: s('Lippi 2008', 'Lippi G, Blanckaert N, Bonini P, et al. Haemolysis: an overview of the leading cause of unsuitable specimens in clinical laboratories. Clin Chem Lab Med. 2008;46:764-72.', { pmid: '18601596', doi: '10.1515/CCLM.2008.170' }),
  cornes2008: s('Cornes 2008', 'Cornes MP, Ford C, Gama R. Spurious hyperkalaemia due to EDTA contamination: common and not always easy to identify. Ann Clin Biochem. 2008;45:601-3.', { pmid: '18768536', doi: '10.1258/acb.2008.007241' }),
  bolstad2013: s('Bolstad 2013', 'Bolstad N, Warren DJ, Nustad K. Heterophilic antibody interference in immunometric assays. Best Pract Res Clin Endocrinol Metab. 2013;27:647-61.', { pmid: '24094636', doi: '10.1016/j.beem.2013.05.011' }),
  fortgens2011: s('Fortgens 2011', 'Fortgens P, Pillay TS. Pseudohyponatremia revisited: a modern-day pitfall. Arch Pathol Lab Med. 2011;135:516-9.', { pmid: '21466372' }),
  simundic2018: s('Simundic 2018 (EFLM-COLABIOCLI)', 'Simundic AM, Bölenius K, Cadamuro J, et al. Joint EFLM-COLABIOCLI recommendation for venous blood sampling. Clin Chem Lab Med. 2018;56:2015-38.', { pmid: '30004902', doi: '10.1515/cclm-2018-0602' }),
  smellie2007: s('Smellie 2007', 'Smellie WS. Spurious hyperkalaemia. BMJ. 2007;334:693-5.', { pmid: '17395950', doi: '10.1136/bmj.39119.607986.47' }),
  sacks2023: s('Sacks 2023', 'Sacks DB, Arnold M, Bakris GL, et al. Guidelines and recommendations for laboratory analysis in the diagnosis and management of diabetes mellitus. Clin Chem. 2023;69:808-68.', { pmid: '37473453', doi: '10.1093/clinchem/hvad080' }),
  lardinois2021: s('Lardinois 2021', 'Lardinois B, Favresse J, Chatelain B, Lippi G, Mullier F. Pseudothrombocytopenia — a review on causes, occurrence and clinical implications. J Clin Med. 2021;10:594.', { pmid: '33557431', doi: '10.3390/jcm10040594' }),
  stjean1996: s('St-Jean 1996', 'St-Jean E, Blain F, Comtois R. High prolactin levels may be missed by immunoradiometric assay in patients with macroprolactinomas. Clin Endocrinol (Oxf). 1996;44:305-9.', { pmid: '8729527' }),
  fraser1989: s('Fraser 1989', 'Fraser CG, Harris EK. Generation and application of data on biological variation in clinical chemistry. Crit Rev Clin Lab Sci. 1989;27:409-37.', { pmid: '2679660' }),
  harris1974: s('Harris 1974', 'Harris EK. Effects of intra- and interindividual variation on the appropriate use of normal ranges. Clin Chem. 1974;20:1535-42.', { pmid: '4430131' }),
  fokkema2006: s('Fokkema 2006', 'Fokkema MR, Herrmann Z, Muskiet FA, Moecks J. Reference change values for brain natriuretic peptides revisited. Clin Chem. 2006;52:1602-3.', { pmid: '16873298' }),
  ricos2014: s('Ricós database (2014)', 'Ricós C, et al. Desirable specifications for total error, imprecision and bias, derived from intra- and inter-individual biologic variation (2014 update). Westgard QC.', { url: 'https://www.westgard.com/biodatabase1.htm' }),
  eflm: s('EFLM Biological Variation Database', 'Aarsand AK, Fernandez-Calle P, Webster C, et al. The EFLM Biological Variation Database. European Federation of Clinical Chemistry and Laboratory Medicine.', { url: 'https://biologicalvariation.eu' }),

  // Informatics
  wong2021: s('Wong 2021', 'Wong A, Otles E, Donnelly JP, et al. External validation of a widely implemented proprietary sepsis prediction model in hospitalized patients. JAMA Intern Med. 2021;181:1065-70.', { pmid: '34152373', doi: '10.1001/jamainternmed.2021.2626' }),
  wong2026: s('Wong 2026', 'Wong A, Currey D, Schwinne M, et al. Multicenter prospective validation of an updated proprietary sepsis prediction model. JAMA Netw Open. 2026;9:e260181.', { pmid: '41758510', doi: '10.1001/jamanetworkopen.2026.0181' }),
  vandersijs2006: s('van der Sijs 2006', 'van der Sijs H, Aarts J, Vulto A, Berg M. Overriding of drug safety alerts in computerized physician order entry. J Am Med Inform Assoc. 2006;13:138-47.', { pmid: '16357358' }),
  osheroff2012: s('Osheroff 2012', 'Osheroff JA, Teich JM, Levick D, et al. Improving Outcomes with Clinical Decision Support: An Implementer’s Guide. 2nd ed. HIMSS; 2012.'),
} satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

export function sourceHref(src: Source): string | undefined {
  if (src.pmid) return `https://pubmed.ncbi.nlm.nih.gov/${src.pmid}/`;
  if (src.doi) return `https://doi.org/${src.doi}`;
  return src.url;
}

export const isSourceId = (id: string): id is SourceId => id in sources;
