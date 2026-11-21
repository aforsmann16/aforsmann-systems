import type { Dog } from "./types";

// The eight fictional dogs from design/mockups/mockup-3-saved-home-list.html.
// Details the mockup doesn't show (sex, Olive's energy and space, Juniper's cats, and the
// hidden dogs' dates) were chosen so the mockup's result still holds: with "has cats",
// "apartment", and "Medium exercise", Daisy, Moose, Toby, and Biscuit fit and the other 4 are hidden.
// Child compatibility was added after usability test 1. Every value is used; adding "has children"
// to the answers above also hides Daisy (Not good with children) and labels Toby.
export const SAMPLE_DOGS: Dog[] = [
  { id: "daisy", name: "Daisy", breed: "Chihuahua mix", ageYears: 9, sex: "Female",
    energyLevel: "Low", catCompatibility: "Unknown", childCompatibility: "Not good with children",
    spaceNeeds: "Fine in an apartment",
    lastUpdated: "2026-11-17" },
  { id: "moose", name: "Moose", breed: "Labrador mix", ageYears: 6, sex: "Male",
    energyLevel: "Low", catCompatibility: "Good with cats", childCompatibility: "Good with children",
    spaceNeeds: "Fine in an apartment",
    lastUpdated: "2026-11-15" },
  { id: "toby", name: "Toby", breed: "Corgi mix", ageYears: 2, sex: "Male",
    energyLevel: "Medium", catCompatibility: "Good with cats", childCompatibility: "Unknown",
    spaceNeeds: "Unknown",
    lastUpdated: "2026-11-14" },
  { id: "biscuit", name: "Biscuit", breed: "Beagle mix", ageYears: 3, sex: "Male",
    energyLevel: "Medium", catCompatibility: "Good with cats", childCompatibility: "Good with children",
    spaceNeeds: "Fine in an apartment",
    lastUpdated: "2026-11-12" },
  { id: "olive", name: "Olive", breed: "Greyhound", ageYears: 5, sex: "Female",
    energyLevel: "Low", catCompatibility: "Not good with cats", childCompatibility: "Unknown",
    spaceNeeds: "Fine in an apartment",
    lastUpdated: "2026-11-10" },
  { id: "juniper", name: "Juniper", breed: "Border Collie mix", ageYears: 1, sex: "Female",
    energyLevel: "High", catCompatibility: "Good with cats", childCompatibility: "Good with children",
    spaceNeeds: "Needs a house or yard",
    lastUpdated: "2026-11-08" },
  { id: "pepper", name: "Pepper", breed: "Pit bull mix", ageYears: 2, sex: "Female",
    energyLevel: "High", catCompatibility: "Not good with cats", childCompatibility: "Unknown",
    spaceNeeds: "Needs a house or yard",
    lastUpdated: "2026-11-06" },
  { id: "rocket", name: "Rocket", breed: "Husky", ageYears: 4, sex: "Male",
    energyLevel: "High", catCompatibility: "Not good with cats", childCompatibility: "Good with children",
    spaceNeeds: "Needs a house or yard",
    lastUpdated: "2026-11-04" },
];
