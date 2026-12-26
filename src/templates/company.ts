import OwnershipTerms from "../components/glc/company/OwnershipTerms.astro";
import type { TemplateMatcher } from "./types";

export const match: TemplateMatcher = ({ slug }) =>
	slug === "website-ownership-and-terms"
		? { component: OwnershipTerms, bodyClass: ["glc-ownership-terms"], replaceRendered: true }
		: null;
