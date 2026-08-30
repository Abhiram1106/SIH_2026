import numpy as np
import math

class GeotechnicalPhysicsEngine:
    def __init__(self):
        # Default soil & geotechnical constants for North Eastern Tertiary Belt
        self.gamma_w = 9.81  # kN/m^3 (Unit weight of water)
        self.default_c_prime = 18.5  # kPa (Effective soil cohesion)
        self.default_phi_prime = 32.0  # degrees (Effective internal friction angle)
        self.default_gamma = 19.2  # kN/m^3 (Soil total unit weight)
        self.default_z = 3.2  # meters (Depth to potential slip surface)

    def calculate_factor_of_safety(
        self, 
        slope_deg: float, 
        rainfall_24h_mm: float,
        c_prime: float = None,
        phi_prime_deg: float = None,
        gamma: float = None,
        z: float = None
    ) -> dict:
        """
        Calculates the geotechnical Factor of Safety (FoS) using the Infinite Slope Stability Model.
        FoS = (c' + (gamma * z - gamma_w * h_w) * cos^2(beta) * tan(phi')) / (gamma * z * sin(beta) * cos(beta))
        """
        c = c_prime if c_prime is not None else self.default_c_prime
        phi = math.radians(phi_prime_deg if phi_prime_deg is not None else self.default_phi_prime)
        g = gamma if gamma is not None else self.default_gamma
        depth = z if z is not None else self.default_z
        beta = math.radians(slope_deg)

        # Hydrological pore-pressure estimation: Water table height h_w driven by 24h rainfall
        # Saturation ratio m = h_w / z
        saturation_ratio = min(max(rainfall_24h_mm / 140.0, 0.0), 1.0)
        h_w = saturation_ratio * depth

        # Resisting Shear Strength (Numerator)
        effective_normal_stress = (g * depth - self.gamma_w * h_w) * (math.cos(beta) ** 2)
        resisting_force = c + effective_normal_stress * math.tan(phi)

        # Driving Shear Stress (Denominator)
        driving_force = g * depth * math.sin(beta) * math.cos(beta)

        if driving_force <= 0:
            fos = 5.0
        else:
            fos = resisting_force / driving_force

        fos = round(float(np.clip(fos, 0.1, 5.0)), 3)

        if fos < 1.0:
            stability_state = "CRITICAL_UNSTABLE (Slope Shear Imminent)"
            hazard_level = "EMERGENCY"
        elif fos <= 1.3:
            stability_state = "MARGINAL_EQUILIBRIUM (Active Sinking Zone)"
            hazard_level = "WARNING"
        elif fos <= 1.5:
            stability_state = "CONDITIONALLY_STABLE (Precautionary Alert)"
            hazard_level = "ELEVATED"
        else:
            stability_state = "GEOTECHNICALLY_STABLE"
            hazard_level = "SAFE"

        return {
            "factor_of_safety": fos,
            "stability_state": stability_state,
            "hazard_level": hazard_level,
            "soil_parameters": {
                "effective_cohesion_kpa": c,
                "internal_friction_angle_deg": math.degrees(phi),
                "soil_unit_weight_kn_m3": g,
                "slip_surface_depth_m": depth,
                "saturation_ratio_m": round(saturation_ratio, 2),
                "pore_water_head_m": round(h_w, 2)
            },
            "forces_kpa": {
                "shear_strength_resisting": round(resisting_force, 2),
                "shear_stress_driving": round(driving_force, 2)
            }
        }

    def calculate_mathew_id_threshold(self, duration_hours: float, current_intensity_mm_h: float) -> dict:
        """
        Implements Mathew et al. (2014) Rainfall Intensity-Duration (I-D) Threshold Model:
        I_crit = 14.82 * (D ^ -0.39)
        """
        d = max(duration_hours, 1.0)
        i_crit = round(14.82 * (d ** -0.39), 2)
        exceedance_pct = round(((current_intensity_mm_h - i_crit) / i_crit) * 100, 1)

        # Generate threshold curve points for visualization (1h to 72h)
        curve_points = []
        for hour in [1, 2, 4, 6, 12, 24, 36, 48, 72]:
            crit = round(14.82 * (hour ** -0.39), 2)
            curve_points.append({
                "duration_hours": hour,
                "critical_intensity_mm_h": crit
            })

        is_threshold_breached = current_intensity_mm_h >= i_crit

        return {
            "model_reference": "Mathew et al. (2014) Landslides Journal 11(4)",
            "duration_hours": d,
            "current_intensity_mm_h": current_intensity_mm_h,
            "critical_threshold_intensity_mm_h": i_crit,
            "is_threshold_breached": is_threshold_breached,
            "exceedance_pct": exceedance_pct,
            "status_text": "THRESHOLD_EXCEEDED (Debris Flow Inevitable)" if is_threshold_breached else "SUB_CRITICAL_RAINFALL",
            "threshold_curve": curve_points
        }

