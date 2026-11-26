import asyncio
import os
import sys
import uuid
from decimal import Decimal

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
sys.path.insert(0, "/app")
sys.path.insert(0, os.getcwd())

from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.test import Test, TestParameter, TestReferenceRange, ResultValueTypeEnum

CBC_PARAMETERS = [
    ("HB", "Haemoglobin", "gm%", [("MALE", 13.0, 17.0, "13.0 - 17.0"), ("FEMALE", 12.0, 15.0, "12.0 - 15.0")], None, 1),
    ("WBC", "Total Leucocyte Count (TLC)", "/cmm", [(None, 4000.0, 11000.0, "4,000 - 11,000")], None, 0),
    ("NEUT", "Neutrophils", "%", [(None, 40.0, 75.0, "40 - 75")], "DIFFERENTIAL COUNT :", 0),
    ("LYMPH", "Lymphocytes", "%", [(None, 20.0, 45.0, "20 - 45")], "DIFFERENTIAL COUNT :", 0),
    ("MONO", "Monocytes", "%", [(None, 2.0, 10.0, "02 - 10")], "DIFFERENTIAL COUNT :", 0),
    ("EOS", "Eosinophils", "%", [(None, 1.0, 6.0, "01 - 06")], "DIFFERENTIAL COUNT :", 0),
    ("BASO", "Basophils", "%", [(None, 0.0, 1.0, "00 - 01")], "DIFFERENTIAL COUNT :", 0),
    ("RBC", "RBCs Count", "mil/cmm", [(None, 3.80, 5.30, "3.80 - 5.30")], "RBCs Indices", 2),
    ("PCV", "Packed Cell Volume (PCV)", "%", [(None, 36.0, 56.0, "36 - 56")], "RBCs Indices", 0),
    ("MCV", "Mean Corpuscular Volume (MCV)", "fl", [(None, 80.0, 100.0, "80 - 100")], "RBCs Indices", 1),
    ("MCH", "Mean Corpuscular Hemoglobin (MCH)", "pg", [(None, 27.0, 32.0, "27.0 - 32.0")], "RBCs Indices", 1),
    ("MCHC", "Mean Corpuscular Hb Con.(MCHC)", "g/dL", [(None, 32.0, 36.0, "32 - 36")], "RBCs Indices", 1),
    ("RDW_CV", "RDW - CV", "%", [(None, 10.0, 28.0, "10 - 28")], "RBCs Indices", 1),
    ("RDW_SD", "RDW - SD", "fl", [(None, 35.0, 56.0, "35 - 56")], "RBCs Indices", 1),
    ("PLT", "Platelets count", "Lacs/cumm", [(None, 1.50, 4.50, "1.50 - 4.50")], "Platelet Indices", 2),
    ("MPV", "MPV", "fl", [(None, 6.5, 12.0, "6.5 - 12")], "Platelet Indices", 1),
    ("PDW", "PDW", "%", [(None, 9.0, 17.0, "9 - 17")], "Platelet Indices", 1),
]

async def sync_cbc_parameters():
    print("🔬 Syncing CBC parameters matching reference PDF...")
    async with AsyncSessionLocal() as session:
        # Find CBC test
        res = await session.execute(select(Test).where(Test.code == "CBC"))
        cbc_test = res.scalar_one_or_none()
        if not cbc_test:
            print("❌ CBC test not found in database!")
            return

        print(f"✅ Found CBC test: {cbc_test.name} (ID: {cbc_test.id})")

        # Fetch existing parameters
        res_params = await session.execute(
            select(TestParameter).where(TestParameter.test_id == cbc_test.id)
        )
        existing_params = {p.code: p for p in res_params.scalars().all()}
        # Also map by name if code varies (e.g. HCT vs PCV)
        existing_by_name = {p.name.upper(): p for p in existing_params.values()}

        added_count = 0
        updated_count = 0

        for order, (p_code, p_name, p_unit, ranges, p_subgroup, precision) in enumerate(CBC_PARAMETERS, start=1):
            param = existing_params.get(p_code)
            if not param:
                # Check alias (e.g. HCT vs PCV, or Hemoglobin vs Haemoglobin)
                if p_code == "PCV" and "HCT" in existing_params:
                    param = existing_params["HCT"]
                elif p_code == "HB" and "HEMOGLOBIN" in existing_by_name:
                    param = existing_by_name["HEMOGLOBIN"]

            if param:
                # Update existing parameter metadata
                param.code = p_code
                param.name = p_name
                param.short_name = p_code
                param.unit = p_unit
                param.subgroup_name = p_subgroup
                param.display_order = order
                param.decimal_precision = precision
                updated_count += 1
                print(f"  [~] Updated parameter: {p_code} - {p_name} (Order: {order})")
            else:
                # Create new parameter
                param = TestParameter(
                    test_id=cbc_test.id,
                    code=p_code,
                    name=p_name,
                    short_name=p_code,
                    unit=p_unit,
                    result_type=ResultValueTypeEnum.NUMBER,
                    decimal_precision=precision,
                    display_order=order,
                    group_name="HAEMATOLOGY",
                    subgroup_name=p_subgroup,
                )
                session.add(param)
                await session.flush()
                added_count += 1
                print(f"  [+] Added missing parameter: {p_code} - {p_name} (Order: {order})")

            # Reference ranges
            res_rr = await session.execute(
                select(TestReferenceRange).where(TestReferenceRange.parameter_id == param.id)
            )
            existing_rr = res_rr.scalars().all()
            if not existing_rr:
                for gender, min_val, max_val, display_str in ranges:
                    rr = TestReferenceRange(
                        parameter_id=param.id,
                        gender=gender,
                        min_value=Decimal(str(min_val)) if min_val is not None else None,
                        max_value=Decimal(str(max_val)) if max_val is not None else None,
                        display_range_string=display_str,
                    )
                    session.add(rr)
                print(f"      Added reference ranges for {p_code}")

        await session.commit()
        print(f"🎉 Done! {added_count} parameters added, {updated_count} updated. Total CBC parameters: {len(CBC_PARAMETERS)}")

if __name__ == "__main__":
    asyncio.run(sync_cbc_parameters())
