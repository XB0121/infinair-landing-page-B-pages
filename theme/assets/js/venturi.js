(() => {
	const configurator = document.querySelector('[data-venturi-configurator]');
	if (!configurator) return;

	const image = configurator.querySelector('[data-venturi-image]');
	const modelViewer = configurator.querySelector('[data-venturi-three-viewer]');
	const view = configurator.querySelector('[data-venturi-view]');
	const modelInputs = [...configurator.querySelectorAll('input[name="venturi-model"]')];
	const viewDots = [...configurator.querySelectorAll('[data-view-angle]')];
	const airflowRange = configurator.querySelector('[data-airflow-range]');
	const pressureRange = configurator.querySelector('[data-pressure-range]');
	const accessoryInput = configurator.querySelector('[data-venturi-accessory]');
	const modelNote = configurator.querySelector('[data-venturi-model-note]');
	const selectionNote = configurator.querySelector('[data-selection-note]');
	const generateButton = configurator.querySelector('[data-generate-selection]');
	const dialog = document.querySelector('[data-venturi-dialog]');
	const turns = [0, -8, 8, 16];
	// Keep the camera distance fixed so accessories extend from the fan without
	// making the main fan appear smaller when the combined model is loaded.
	let angleIndex = 0;
	let pointerStart = null;
	let accessoryProgress = 0;
	let accessoryAnimationFrame = 0;
	let accessoryStagger = true;
	const accessoryAnimationDuration = 720;

	const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value));
	const selectedValue = (name) => configurator.querySelector(`input[name="${name}"]:checked`)?.value || '';
	const selectedModel = () => configurator.querySelector('input[name="venturi-model"]:checked');
	const selectedAccessory = () => accessoryInput?.checked ? accessoryInput.value : 'None';
	const selectedMaterial = () => 'aluminum';

	const updateRange = (input) => {
		if (!input) return;
		const fill = ((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
		input.style.setProperty('--range-fill', `${fill}%`);
	};

	const updateSummary = () => {
		const model = selectedModel();
		if (model?.dataset.previewOnly === '1') {
			configurator.querySelector('[data-summary-model]').textContent = model.dataset.name;
			configurator.querySelector('[data-summary-airflow]').textContent = '3D preview';
			configurator.querySelector('[data-summary-duty-label]').textContent = 'Performance pending';
			configurator.querySelector('[data-summary-configuration]').textContent = 'CAD geometry only · verified selection data pending';
			return;
		}
		const airflow = `${formatNumber(airflowRange.value)} m³/h`;
		const pressure = `${formatNumber(pressureRange.value)} Pa`;
		configurator.querySelector('[data-summary-model]').textContent = model?.dataset.name || '';
		configurator.querySelector('[data-summary-airflow]').textContent = airflow;
		configurator.querySelector('[data-summary-duty-label]').textContent = 'Design airflow';
		const accessory = accessoryInput?.checked ? ' · JW isolators' : '';
		configurator.querySelector('[data-summary-configuration]').textContent = `${selectedValue('drive')} · ${selectedValue('mounting')}${accessory} · ${airflow} · ${pressure}`;
		configurator.querySelector('[data-airflow-output]').textContent = airflow;
		configurator.querySelector('[data-pressure-output]').textContent = pressure;
	};

	const setAngle = (nextIndex) => {
		angleIndex = (nextIndex + turns.length) % turns.length;
		view.style.setProperty('--venturi-turn', `${turns[angleIndex]}deg`);
		if (modelViewer && !modelViewer.hidden) modelViewer.setCameraAngle?.(angleIndex);
		viewDots.forEach((dot, index) => dot.classList.toggle('is-active', index === angleIndex));
	};

	const setAccessoryProgress = (value, stagger = accessoryStagger) => {
		accessoryProgress = Math.max(0, Math.min(1, value));
		if (!modelViewer) return;
		modelViewer.setAccessoryProgress?.(accessoryProgress, stagger);
		modelViewer.dataset.accessoryProgress = accessoryProgress.toFixed(3);
	};

	const animateAccessory = (show) => {
		window.cancelAnimationFrame(accessoryAnimationFrame);
		accessoryStagger = show;
		const target = show ? 1 : 0;
		const from = accessoryProgress;
		const startedAt = performance.now();
		const frame = (now) => {
			const progress = Math.min(1, (now - startedAt) / accessoryAnimationDuration);
			setAccessoryProgress(from + ((target - from) * progress));
			if (progress < 1) accessoryAnimationFrame = window.requestAnimationFrame(frame);
		};
		accessoryAnimationFrame = window.requestAnimationFrame(frame);
	};

	const showSelectedPreview = (input) => {
		const modelSource = input.dataset.model || '';
		const imageSource = input.dataset.image || '';
		const label = `${input.dataset.name} ${input.dataset.title}`;
		const useModel = Boolean(modelSource && modelViewer);
		const previewOnly = input.dataset.previewOnly === '1';
		if (modelNote) modelNote.hidden = !previewOnly;
		if (generateButton) generateButton.disabled = previewOnly;
		configurator.querySelectorAll('[data-airflow-range], [data-pressure-range], input[name="drive"], input[name="mounting"]').forEach((control) => {
			control.disabled = previewOnly;
		});
		if (selectionNote) {
			selectionNote.querySelector('strong').textContent = previewOnly ? '3D preview only' : 'Selection ready';
			selectionNote.querySelector('span').textContent = previewOnly
				? 'Verified performance data is needed before engineering selection.'
				: 'Performance curves and dimensional drawings will be included in the generated submittal.';
		}

		view.classList.toggle('is-3d', useModel);
		if (modelViewer) {
			modelViewer.hidden = !useModel;
			modelViewer.dataset.autoFrame = input.dataset.autoFrame || '0';
			if (useModel && modelViewer.dataset.src !== modelSource) {
				modelViewer.dataset.src = modelSource;
				modelViewer.load?.(modelSource);
			}
			modelViewer.setAttribute('aria-label', `${label} interactive 3D model`);
		}
		image.hidden = useModel;
		if (!useModel) {
			image.src = imageSource;
			image.alt = `${label} selection preview`;
		}
		setAngle(0);
	};

	const syncAccessoryAvailability = (modelInput) => {
		if (!accessoryInput) return;
		const supported = Boolean(modelInput?.dataset.accessoryMaterial && modelViewer);
		accessoryInput.disabled = !supported;
		if (!supported) accessoryInput.checked = false;
		if (!supported) setAccessoryProgress(0);
		const label = accessoryInput.closest('label');
		label?.classList.toggle('is-disabled', !supported);
		label?.classList.toggle('is-selected', supported && accessoryInput.checked);
		const note = configurator.querySelector('[data-accessory-note]');
		if (note) note.textContent = supported
			? 'Automatically assembled at the four base mounting points in the 3D model.'
			: 'Select the YFBCQQ 3D model to configure this accessory.';
	};

	modelInputs.forEach((input) => input.addEventListener('change', () => {
		modelInputs.forEach((item) => item.closest('.venturi-choice-card')?.classList.toggle('is-selected', item.checked));
		view.classList.add('is-changing');
		window.setTimeout(() => {
			syncAccessoryAvailability(input);
			showSelectedPreview(input);
			configurator.querySelector('[data-metric-airflow]').textContent = input.dataset.airflow;
			configurator.querySelector('[data-metric-pressure]').textContent = input.dataset.pressure;
			configurator.querySelector('[data-metric-efficiency]').textContent = input.dataset.efficiency;
			view.classList.remove('is-changing');
			updateSummary();
		}, 220);
		updateSummary();
	}));

	accessoryInput?.addEventListener('change', () => {
		accessoryInput.closest('label')?.classList.toggle('is-selected', accessoryInput.checked);
		animateAccessory(accessoryInput.checked);
		updateSummary();
	});

	modelViewer?.addEventListener('venturi-model-ready', () => {
		window.requestAnimationFrame(() => setAccessoryProgress(accessoryInput?.checked ? 1 : 0));
		modelViewer.setMaterialPreset?.(selectedMaterial());
	});

	configurator.querySelectorAll('.venturi-option-group input').forEach((input) => input.addEventListener('change', () => {
		input.closest('.venturi-option-group').querySelectorAll('label').forEach((label) => label.classList.toggle('is-selected', label.contains(input) && input.checked));
		updateSummary();
	}));

	[airflowRange, pressureRange].forEach((input) => {
		updateRange(input);
		input?.addEventListener('input', () => { updateRange(input); updateSummary(); });
	});

	viewDots.forEach((dot) => dot.addEventListener('click', () => setAngle(Number(dot.dataset.viewAngle))));
	configurator.querySelectorAll('[data-view-step]').forEach((button) => button.addEventListener('click', () => setAngle(angleIndex + Number(button.dataset.viewStep))));
	view.addEventListener('pointerdown', (event) => {
		if (modelViewer && !modelViewer.hidden) return;
		pointerStart = event.clientX;
		view.setPointerCapture?.(event.pointerId);
	});
	view.addEventListener('pointerup', (event) => {
		if (pointerStart === null) return;
		const distance = event.clientX - pointerStart;
		if (Math.abs(distance) > 26) setAngle(angleIndex + (distance < 0 ? 1 : -1));
		pointerStart = null;
	});

	configurator.querySelectorAll('[data-scroll-to]').forEach((button) => button.addEventListener('click', () => {
		configurator.querySelector(`#${button.dataset.scrollTo}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}));

	if ('IntersectionObserver' in window) {
		const tabs = [...configurator.querySelectorAll('[data-scroll-to]')];
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				tabs.forEach((tab) => tab.classList.toggle('is-active', tab.dataset.scrollTo === entry.target.id));
			});
		}, { rootMargin: '-25% 0px -60% 0px' });
		configurator.querySelectorAll('.venturi-section').forEach((section) => observer.observe(section));
	}

	const closeDialog = () => {
		dialog?.classList.remove('is-open');
		dialog?.setAttribute('aria-hidden', 'true');
	};
	configurator.querySelector('[data-generate-selection]')?.addEventListener('click', () => {
		const model = selectedModel();
		const rows = [
			['Model', model?.dataset.name || ''],
			['Design airflow', `${formatNumber(airflowRange.value)} m³/h`],
			['Static pressure', `${formatNumber(pressureRange.value)} Pa`],
			['Drive type', selectedValue('drive')],
			['Mounting', selectedValue('mounting')],
			['Accessory', selectedAccessory()],
		];
		const summary = dialog?.querySelector('[data-dialog-summary]');
		if (summary) summary.innerHTML = rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
		dialog?.classList.add('is-open');
		dialog?.setAttribute('aria-hidden', 'false');
		dialog?.querySelector('.venturi-dialog-close')?.focus();
	});
	document.querySelectorAll('[data-close-venturi]').forEach((button) => button.addEventListener('click', closeDialog));
	document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeDialog(); });

	syncAccessoryAvailability(selectedModel());
	modelViewer?.setMaterialPreset?.(selectedMaterial());
	updateSummary();
})();
