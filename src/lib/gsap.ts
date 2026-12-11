/**
 * Central GSAP registration. Import this module once (from a client
 * component) before any animation code runs. GSAP 3.13+ ships SplitText,
 * MotionPath and DrawSVG inside the `gsap` package — no Club membership.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, useGSAP, DrawSVGPlugin, MotionPathPlugin, SplitText);

export { gsap, ScrollTrigger, useGSAP, DrawSVGPlugin, MotionPathPlugin, SplitText };
