import Chart from "chart.js/auto";

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("[data-print]")?.addEventListener("click", () => window.print());

    document.querySelectorAll("form[data-confirm]").forEach((form) => {
        form.addEventListener("submit", (event) => {
            if (!window.confirm(form.dataset.confirm)) event.preventDefault();
        });
    });

    document.querySelectorAll("[data-appointment-form]").forEach((form) => {
        const total = form.querySelector("[data-total]");
        const checkboxes = [...form.querySelectorAll('input[name="service_ids[]"]')];
        const serviceSelect = form.querySelector('select[name="service_ids[]"]');
        const updateTotal = () => {
            const selected = serviceSelect
                ? [...serviceSelect.selectedOptions]
                : checkboxes.filter((checkbox) => checkbox.checked);
            const price = selected.reduce((sum, option) => sum + Number(option.dataset.price), 0);
            const minutes = selected.reduce((sum, option) => sum + Number(option.dataset.duration), 0);
            total.textContent = selected.length
                ? `Estimated total: ₱${price.toLocaleString("en-PH", { minimumFractionDigits: 2 })} · Combined visit: ${minutes} minutes`
                : "Select a service to calculate the visit.";
        };
        checkboxes.forEach((checkbox) => checkbox.addEventListener("change", updateTotal));
        serviceSelect?.addEventListener("change", updateTotal);
        updateTotal();
    });

    const gallery = document.querySelector("[data-gallery-dialog]");
    if (gallery) {
        const preview = gallery.querySelector("[data-gallery-preview]");
        const caption = gallery.querySelector("[data-gallery-caption]");
        const images = [...document.querySelectorAll("[data-gallery-open]")];
        let currentGroup = "";
        let currentIndex = 0;
        const groupImages = () => images.filter((image) => image.dataset.galleryGroup === currentGroup);
        const showImage = () => {
            const image = groupImages()[currentIndex];
            if (!image) return;
            preview.src = image.querySelector("img").src;
            preview.alt = image.querySelector("img").alt;
            caption.textContent = `${image.dataset.caption} (${currentIndex + 1}/${groupImages().length})`;
        };
        images.forEach((image) => image.addEventListener("click", () => {
            currentGroup = image.dataset.galleryGroup;
            currentIndex = Number(image.dataset.galleryIndex);
            showImage();
            gallery.showModal();
        }));
        gallery.querySelector("[data-gallery-close]").addEventListener("click", () => gallery.close());
        gallery.querySelector("[data-gallery-prev]").addEventListener("click", () => {
            currentIndex = (currentIndex - 1 + groupImages().length) % groupImages().length;
            showImage();
        });
        gallery.querySelector("[data-gallery-next]").addEventListener("click", () => {
            currentIndex = (currentIndex + 1) % groupImages().length;
            showImage();
        });
        gallery.addEventListener("click", (event) => {
            if (event.target === gallery) gallery.close();
        });
        document.addEventListener("keydown", (event) => {
            if (!gallery.open) return;
            if (event.key === "ArrowLeft") gallery.querySelector("[data-gallery-prev]").click();
            if (event.key === "ArrowRight") gallery.querySelector("[data-gallery-next]").click();
        });
    }

    const appointmentChart = document.querySelector("[data-appointment-chart]");
    if (appointmentChart) {
        new Chart(appointmentChart, {
            type: "bar",
            data: {
                labels: JSON.parse(appointmentChart.dataset.labels),
                datasets: [{
                    label: "Appointments",
                    data: JSON.parse(appointmentChart.dataset.values),
                    backgroundColor: ["#087f82", "#50a9a4", "#70b98d", "#d88b85", "#91a0a5"],
                    borderRadius: 6,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                plugins: { legend: { display: false } },
            },
        });
    }
});
