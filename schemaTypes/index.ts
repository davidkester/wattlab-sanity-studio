import { localizedString, localizedText, localizedSlug } from "./lib/localized";
import heroSection from "./objects/heroSection";
import page from "./page";
import splitHeroSection from "./objects/splitHeroSection";
import vacancySection from "./objects/vacancySection";
import jobPost from "./jobPost";
import vacanciesListSection from "./objects/vacanciesListSection";
import cardsSection from "./objects/cardsSection";
import faqSection from "./objects/faqSection";
import newsSection from "./objects/newsSection";
import videoHeroSection from "./objects/videoHeroSection";
import resultsBlockSection from "./objects/resultsBlockSection";
import statsBlockSection from "./objects/statsBlockSection";
import videoSection from "./objects/videoSection";
import appShowcaseSection from "./objects/appShowcaseSection";
import statementSection from "./objects/statementSection";
import featureCardsSection from "./objects/featureCardsSection";
import specsTableSection from "./objects/specsTableSection";
import regulationImpactBlockSection from "./objects/regulationImpactBlockSection";
import siteSettings from "./siteSettings";
import { postType } from "./old-website/postType";
import { pressReleaseType } from "./old-website/pressReleaseType";
import { externalPublication } from "./old-website/externalPublication";
import { sharedImage } from "./old-website/sharedImage";
import { tag } from "./old-website/tag";
import { captionType } from "./old-website/captionType";
import { internationalizedArrayCaptionType } from "./old-website/internationalizedArrayCaptionType"
import stepsTimelineSection from "./objects/stepsTimelineSection";
import productsSection from "./objects/productsSection";
import projectCasesSection from "./objects/projectCasesSection";
import serviceListSection from "./objects/serviceListSection";
import { navigation } from "./navigation";

export const schemaTypes = [

	// Tekst in alle talen (nl/en/de)
	localizedString,
	localizedText,
	localizedSlug,

	// New website
	navigation,
	page,
	jobPost,
	heroSection,
	vacancySection,
	splitHeroSection,
	vacanciesListSection,
	cardsSection,
	faqSection,
	newsSection,
	videoHeroSection,
	resultsBlockSection,
	statsBlockSection,
	videoSection,
	appShowcaseSection,
	statementSection,
	featureCardsSection,
	specsTableSection,
	regulationImpactBlockSection,
	stepsTimelineSection,
	productsSection,
	projectCasesSection,
	serviceListSection,
	siteSettings,

	// Old website
	postType,
	pressReleaseType,
	externalPublication,
	sharedImage,
	tag,
	captionType,
	internationalizedArrayCaptionType,
];
