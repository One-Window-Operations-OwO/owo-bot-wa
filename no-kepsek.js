async function getSekolahData(npsn) {
  try {
    const apiHeaders = {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie:
        "BNI_persistence=loBsixwO2PznD3anBe3G7iGGItiIlJeSoqOEU0WHOQeppAcllasC4GWDdG2PDrlBr62YmZNZyRkI6eBCgGkbyg==; djanCook=eyJzZXNzaWQiOiIxNzNGMzk5Ni1FRDM3LTRENDktODQ4Ny01MzREMENFNTM0MjEiLCJwaWQiOiJBQkQ0MDJENS0xQTI4LTQ2OTUtOEI1OS01RDM5MzFCQUNDRjciLCJ1c2VyIjoiYm9zZGFrZmlzaWtzbWFAZ21haWwuY29tIiwidHlwZSI6IjUiLCJuYW1hIjoiTnVydWwgTWFoZnVkaSAoRGl0LiBTTUEpIiwibGVtYmFnYSI6bnVsbCwid2lsYXlhaCI6IjAwMDAwMCIsInNla29sYWgiOm51bGwsImV4cCI6MH0%3D",
    };

    let response = await fetch(
      "https://datadik.kemendikdasmen.go.id/refsp/q/173F3996-ED37-4D49-8487-534D0CE53421",
      {
        method: "POST",
        headers: apiHeaders,
        body: "q=" + encodeURIComponent(npsn),
      }
    );
    const data = await response.json();

    if (!data || data.length === 0) {
      return {
        npsn,
        namaSekolah: "Data tidak ditemukan",
        namaKepsek: "",
        noHpKepsek: "",
      };
    }

    const id = data[0][0];
    const namaSekolah = data[0][1];

    response = await fetch(
      "https://datadik.kemendikdasmen.go.id/ma74/sekolahptk/" + id + "/1",
      {
        method: "GET",
        headers: apiHeaders,
      }
    );
    const ptk = await response.json();
    let namaKepsek = "";
    let ptkIdKepsek = "";
    let noHpKepsek = "";

    for (const person of ptk) {
      if (person.jabatan_ptk === "Kepala Sekolah") {
        namaKepsek = person.nama;
        ptkIdKepsek = person.ptk_id;
        break;
      }
    }

    if (ptkIdKepsek) {
      try {
        const detailResponse = await fetch(
          `https://datadik.kemendikdasmen.go.id/manage/detailptk/${ptkIdKepsek}/B5779649-040A-433E-B035-CCF5C0EB78A7`,
          {
            method: "GET",
            headers: apiHeaders,
          }
        );
        const htmlText = await detailResponse.text();

        const noHpMatch = htmlText.match(/<dt>No HP<\/dt>\s*<dd>([^<]+)<\/dd>/);
        if (noHpMatch && noHpMatch[1]) {
          noHpKepsek = noHpMatch[1].trim();
        }
      } catch (error) {
        console.log(
          `Warning: Failed to fetch detail PTK for ${npsn} -`,
          error.message
        );
      }
    }

    return {
      npsn,
      namaSekolah,
      namaKepsek,
      noHpKepsek,
    };
  } catch (error) {
    console.error(`Error processing NPSN ${npsn}:`, error.message);
    return {
      npsn,
      namaSekolah: "Error: " + error.message,
      namaKepsek: "",
      noHpKepsek: "",
    };
  }
}

module.exports = { getSekolahData };
