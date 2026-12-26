# API smoke tests
Run the app with `npm run dev` in one terminal. In another terminal:

```bash
curl -i http://localhost:3000/health
curl -i -X POST http://localhost:3000/api/estimate \
  -H 'Content-Type: application/json' \
  --data '{"name":"ERP","users":800,"traffic":[8,6,5,4,4,8,18,35,55,70,82,90,88,84,78,85,95,80,55,35,24,18,13,10],"storageGb":250,"dataOutGb":120,"needsOsControl":false,"dataMustStayOnCampus":false}'
curl -i -X POST http://localhost:3000/api/scenarios \
  -H 'Content-Type: application/json' \
  --data '{"name":"ERP","users":800,"traffic":[8,6,5,4,4,8,18,35,55,70,82,90,88,84,78,85,95,80,55,35,24,18,13,10],"storageGb":250,"dataOutGb":120,"needsOsControl":false,"dataMustStayOnCampus":false}'
```

Invalid payload check: send a `traffic` array with fewer than 24 values to `/api/estimate`; expected HTTP 400 with validation details.
