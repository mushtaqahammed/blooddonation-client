import { districts, upazilas } from "@/lib/bangladesh-geo"

export function getDistrictName(districtId: string) {
  return districts.find((district) => district.id === districtId)?.name ?? districtId
}

export function getUpazilaName(upazilaId: string) {
  return upazilas.find((upazila) => upazila.id === upazilaId)?.name ?? upazilaId
}
