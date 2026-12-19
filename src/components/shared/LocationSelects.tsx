"use client";

import { DISTRICTS } from "@/lib/constants/districts";
import { getUpazilasByDistrictId } from "@/lib/constants/upazilas";

type BaseSelectProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
};

type DistrictSelectProps = BaseSelectProps & {
  includeAll?: boolean;
  allLabel?: string;
  placeholder?: string;
};

type UpazilaSelectProps = BaseSelectProps & {
  districtId: string;
  includeAll?: boolean;
  allLabel?: string;
  placeholder?: string;
};

// District dropdown shared by every form and filter. The option value is the
// stable district id while the label stays the English display name, so saved
// payloads never depend on the visible spelling or option order.
export function DistrictSelect({
  value,
  onChange,
  className,
  name,
  id,
  disabled = false,
  invalid = false,
  ariaLabel,
  includeAll = false,
  allLabel = "All Districts",
  placeholder,
}: DistrictSelectProps) {
  return (
    <select
      id={id}
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      className={`${className ?? ""} disabled:cursor-not-allowed disabled:opacity-60`.trim()}
    >
      {includeAll ? (
        <option value="all">{allLabel}</option>
      ) : placeholder ? (
        <option value="">{placeholder}</option>
      ) : null}
      {DISTRICTS.map((district) => (
        <option key={district.id} value={district.id}>
          {district.name}
        </option>
      ))}
    </select>
  );
}

// Dependent upazila dropdown. It filters with district_id, stays disabled until
// a real district is chosen, and uses the stable upazila id as its value.
export function UpazilaSelect({
  districtId,
  value,
  onChange,
  className,
  name,
  id,
  disabled = false,
  invalid = false,
  ariaLabel,
  includeAll = false,
  allLabel = "All Upazilas",
  placeholder,
}: UpazilaSelectProps) {
  const hasDistrict = Boolean(districtId) && districtId !== "all";
  const upazilas = hasDistrict ? getUpazilasByDistrictId(districtId) : [];
  const isDisabled = disabled || upazilas.length === 0;

  return (
    <select
      id={id}
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      className={`${className ?? ""} disabled:cursor-not-allowed disabled:opacity-60`.trim()}
    >
      {includeAll ? (
        <option value="all">{allLabel}</option>
      ) : placeholder ? (
        <option value="">{placeholder}</option>
      ) : null}
      {upazilas.map((upazila) => (
        <option
          key={`${upazila.district_id}-${upazila.id}`}
          value={upazila.id}
        >
          {upazila.name}
        </option>
      ))}
    </select>
  );
}
